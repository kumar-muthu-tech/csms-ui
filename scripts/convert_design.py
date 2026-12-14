#!/usr/bin/env python3
"""
Converts the design boards (design-src/*.dc.html, exported from the UI/UX design canvas)
into React pages (src/pages/*.jsx + scoped CSS). Run:  python scripts/convert_design.py
Markup, inline styles and CSS are carried over 1:1, so the React UI looks like the design.
"""
import json, re, sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'design-src', ROOT / 'src' / 'pages'
OUT.mkdir(parents=True, exist_ok=True)

VOID = {'input', 'img', 'br', 'hr', 'meta', 'link'}
INLINE = {'a', 'b', 'i', 'u', 'span', 'button', 'input', 'label', 'select', 'code', 'strong', 'em', 'svg', 'img', 'small'}
ATTR_MAP = {'class': 'className', 'for': 'htmlFor', 'viewbox': 'viewBox', 'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap',
            'stroke-linejoin': 'strokeLinejoin', 'fill-rule': 'fillRule', 'clip-rule': 'clipRule', 'tabindex': 'tabIndex', 'maxlength': 'maxLength',
            'readonly': 'readOnly', 'colspan': 'colSpan', 'rowspan': 'rowSpan', 'autocomplete': 'autoComplete'}
BOOL = {'disabled', 'checked', 'selected', 'readonly', 'required', 'multiple'}
ROUTES = {'Dashboard.dc.html': '/', 'ChargePoints.dc.html': '/charge-points', 'ChargePointDetail.dc.html': '/charge-points/BLR-MG-002',
          'Sessions.dc.html': '/sessions', 'Tariffs.dc.html': '/tariffs'}
# text that starts a section -> element id (menu items that share one board scroll to these)
ANCHORS = {
    'Sessions': {'Reservations': 'reservations'},
    'Tariffs': {'Invoices and charge detail records': 'billing'},
    'SmartCharging': {'Charging profile templates': 'profiles'},
    'Customers': {'Users & roles': 'users'},
    'Maintenance': {'Firmware images': 'firmware', 'Request diagnostics': 'diagnostics', 'Certificates': 'certificates', 'Security events': 'security', 'Config templates': 'config-templates'},
    'Admin': {'Organizations': 'organizations', 'Webhooks': 'integrations', 'Reports': 'reports', 'Audit log': 'audit', 'Global settings': 'settings'},
}


class Node:
    def __init__(s, tag, attrs): s.tag, s.attrs, s.kids = tag, attrs, []


class Tree(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True)
        s.root = Node('#root', []); s.stack = [s.root]
    def handle_starttag(s, tag, attrs):
        n = Node(tag, attrs); s.stack[-1].kids.append(n)
        if tag not in VOID: s.stack.append(n)
    def handle_startendtag(s, tag, attrs): s.stack[-1].kids.append(Node(tag, attrs))
    def handle_endtag(s, tag):
        if tag in VOID: return
        for i in range(len(s.stack) - 1, 0, -1):
            if s.stack[i].tag == tag: del s.stack[i:]; return
    def handle_data(s, d): s.stack[-1].kids.append(d)


def camel(p):
    return re.sub(r'-([a-z])', lambda m: m.group(1).upper(), p.strip())


def style_obj(css):
    items = []
    for decl in [d for d in css.split(';') if ':' in d]:
        k, v = decl.split(':', 1)
        k = k.strip()
        key = camel(k)
        items.append(f'{key}:{json.dumps(v.strip(), ensure_ascii=False)}')
    return '{{' + ','.join(items) + '}}'


def hole(v):
    m = re.fullmatch(r'\s*\{\{\s*([\w.$]+)\s*\}\}\s*', v)
    return m.group(1) if m else None


def attr_str(tag, attrs):
    out = []
    for k, v in attrs:
        if k.startswith('hint-') or k == 'data-picture-slot': continue
        name = ATTR_MAP.get(k, k)
        if tag == 'input' and k == 'value': name = 'defaultValue'
        if k == 'checked': name = 'defaultChecked'
        if k == 'selected': name = 'defaultSelected'
        if k == 'onclick': name = 'onClick'
        if v is None or (k in BOOL and v in ('', k)):
            out.append(name); continue
        h = hole(v)
        if h is not None: out.append(f'{name}={{{h}}}'); continue
        if k == 'style': out.append(f'style={style_obj(v)}'); continue
        if k == 'href' and tag == 'a' and v in ROUTES: out.append(f'to={json.dumps(ROUTES[v], ensure_ascii=False)}'); continue
        out.append(f'{name}={json.dumps(v, ensure_ascii=False)}' if '"' not in v and '{' not in v and '\n' not in v else f'{name}={{{json.dumps(v, ensure_ascii=False)}}}')
    return (' ' + ' '.join(out)) if out else ''


def text_node(t, pre):
    if pre: return '{' + json.dumps(t, ensure_ascii=False) + '}'
    t2 = re.sub(r'\s+', ' ', t)
    if t2.strip() == '': return None
    if re.search(r'[{}<>]|^\s|\s$', t2): return '{' + json.dumps(t2, ensure_ascii=False) + '}'
    return t2


def emit(n, page, pre=False, depth=0):
    if isinstance(n, str): return text_node(n, pre) or ''
    tag = n.tag
    if tag in ('helmet', 'style', 'script', 'title'): return ''
    if tag == 'sc-if':
        cond = hole(dict(n.attrs).get('value', '')) or 'true'
        return '{' + cond + ' && (<>' + ''.join(emit_kids(n, page, pre)) + '</>)}'
    if tag == 'sc-for' or tag == 'dc-import': return ''
    jt = 'Link' if (tag == 'a' and any(k == 'href' and v in ROUTES for k, v in n.attrs)) else tag
    attrs = list(n.attrs)
    if jt == 'Link': attrs = [(k, v) for k, v in attrs if k != 'href'] + [('href', dict(n.attrs)['href'])]
    a = attr_str(tag, attrs)
    if jt == 'Link':
        txt0 = next((k for k in n.kids if isinstance(k, str) and k.strip()), '').strip()
        if re.fullmatch(r'[A-Z]{3}-[A-Z]+-\d+', txt0): a = a.replace('BLR-MG-002', txt0)
    # anchors
    first = next((k for k in n.kids if isinstance(k, str) and k.strip()), None)
    if first is not None and page in ANCHORS:
        txt = re.sub(r'\s+', ' ', first).strip()
        for t, i in ANCHORS[page].items():
            if txt == t:
                a += f' id="{i}"'; break
    if tag == 'a' and dict(n.attrs).get('href') == '#': a = a.replace(' href="#"', ' href="#" onClick={(e) => e.preventDefault()}')
    if tag in VOID: return f'<{jt}{a} />'
    kids = ''.join(emit_kids(n, page, pre or tag == 'pre'))
    return f'<{jt}{a}>{kids}</{jt}>'


def emit_kids(n, page, pre):
    out = []
    for i, k in enumerate(n.kids):
        if isinstance(k, str) and not pre and k.strip() == '':
            prev = n.kids[i - 1] if i > 0 else None; nxt = n.kids[i + 1] if i + 1 < len(n.kids) else None
            inl = lambda x: isinstance(x, Node) and x.tag in INLINE
            if inl(prev) and inl(nxt): out.append('{" "}')
            continue
        out.append(emit(k, page, pre))
    return out


def find(n, tag):
    if isinstance(n, str): return None
    if n.tag == tag: return n
    for k in n.kids:
        r = find(k, tag)
        if r: return r


def scope_css(css, cls):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out = []
    for sel, body in re.findall(r'([^{}]+)\{([^{}]*)\}', css):
        parts = []
        for s in sel.split(','):
            s = s.strip()
            if not s: continue
            parts.append(f'.{cls}' if s == 'body' else f'.{cls} {s}')
        out.append(f'{",".join(parts)}{{{body.strip()}}}')
    return '\n'.join(out) + '\n'


def convert(name, title_cls, layout):
    raw = (SRC / f'{name}.dc.html').read_text(encoding='utf8')
    css = ''.join(re.findall(r'<style>(.*?)</style>', re.search(r'<helmet>.*?</helmet>', raw, re.S).group(0), re.S))
    css = re.sub(r'@import[^;]*;', '', css)
    xdc = re.search(r'<x-dc>(.*?)</x-dc>', raw, re.S).group(1)
    xdc = re.sub(r'<helmet>.*?</helmet>', '', xdc, flags=re.S)
    t = Tree(); t.feed(xdc)
    cls = f'pg-{name}'
    (OUT / f'{name}.css').write_text(scope_css(css, cls), encoding='utf8')
    if layout:
        main = find(t.root, 'main')
        attrs = [(k, v) for k, v in main.attrs] + [('class', cls)]
        main.attrs = attrs
        body = emit(main, name)
    else:
        top = next(k for k in t.root.kids if isinstance(k, Node))
        top.attrs = [(k, v) for k, v in top.attrs if k != 'style'] + [('class', cls)] + [('style', dict(top.attrs).get('style', ''))]
        body = emit(top, name)
        body = body.replace('width:"1440px"', 'width:"100%",maxWidth:"1440px"')
    return body


def write_page(name, body, imports='', pre='', extra_props=''):
    uses_link = '<Link' in body
    head = "import { Link } from 'react-router-dom';\n" if uses_link else ''
    (OUT / f'{name}.jsx').write_text(
        f"// GENERATED by scripts/convert_design.py from design-src/{name}.dc.html — edit the design, then re-run.\n{head}{imports}import './{name}.css';\n\n"
        f"export default function {name}({extra_props}) {{\n{pre}  return (\n    {body}\n  );\n}}\n", encoding='utf8')


if __name__ == '__main__':
    for n in ['Dashboard', 'ChargePoints', 'Sessions', 'Tariffs', 'SmartCharging', 'Customers', 'Maintenance', 'Admin']:
        write_page(n, convert(n, n, True)); print('page', n)
    write_page('States', convert('States', 'States', False)); print('page States')
    write_page('DesignSystem', convert('Main', 'Main', False).replace('pg-Main', 'pg-DesignSystem')); (OUT / 'DesignSystem.css').write_text((OUT / 'Main.css').read_text(encoding='utf8').replace('pg-Main', 'pg-DesignSystem'), encoding='utf8'); (OUT / 'Main.css').unlink(); print('page DesignSystem (Main)')
    write_page('Login', convert('Login', 'Login', False)); print('page Login')
    # charge point detail has tab state: the converter emits free variables (ov, sOv, goOv …) defined here
    body = convert('ChargePointDetail', 'ChargePointDetail', True)
    pre = """  const [tab, setTab] = useState('ov');
  const on = { color: '#0F766E', fontWeight: 600, borderBottomColor: '#0F766E' };
  const keys = ['ov', 'co', 'cm', 'cf', 'pr', 'fw', 'ms', 'hi'];
  const V = {};
  keys.forEach((k) => { const K = k[0].toUpperCase() + k.slice(1); V[k] = tab === k; V['s' + K] = tab === k ? on : {}; V['go' + K] = () => setTab(k); });
  const { ov, co, cm, cf, pr, fw, ms, hi, sOv, sCo, sCm, sCf, sPr, sFw, sMs, sHi, goOv, goCo, goCm, goCf, goPr, goFw, goMs, goHi } = V;
"""
    write_page('ChargePointDetail', body, imports="import { useState } from 'react';\n", pre=pre); print('page ChargePointDetail')
