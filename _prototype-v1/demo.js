// Sample data used when the CSMS API is unreachable or an endpoint is not implemented yet.
export const demoCps = [
  { id: 'BLR-MG-001', siteId: 'MG Road Hub', ocppVersion: '1.6', connectionStatus: 'online', vendor: 'ABB', model: 'Terra AC 7', firmwareVersion: '1.8.2', connectors: ['Charging', 'Available'], kw: 7.2 },
  { id: 'BLR-MG-002', siteId: 'MG Road Hub', ocppVersion: '2.0.1', connectionStatus: 'online', vendor: 'Delta', model: 'DC Wallbox 50', firmwareVersion: '3.1.0', connectors: ['Charging', 'Charging'], kw: 46.5 },
  { id: 'BLR-KOR-014', siteId: 'Koramangala Mall', ocppVersion: '1.6', connectionStatus: 'online', vendor: 'Exicom', model: 'AC22', firmwareVersion: '2.0.4', connectors: ['Available', 'Preparing'], kw: 0 },
  { id: 'BLR-WF-007', siteId: 'Whitefield Tech Park', ocppVersion: '2.1', connectionStatus: 'online', vendor: 'Kempower', model: 'S-Series 150', firmwareVersion: '4.2.1', connectors: ['Charging', 'Available'], kw: 58 },
  { id: 'BLR-HSR-003', siteId: 'HSR Layout', ocppVersion: '1.6', connectionStatus: 'offline', vendor: 'Servotech', model: 'AC7', firmwareVersion: '1.2.0', connectors: ['Unavailable'], kw: 0 },
  { id: 'BLR-IND-021', siteId: 'Indiranagar', ocppVersion: '2.0.1', connectionStatus: 'online', vendor: 'Delta', model: 'AC Max', firmwareVersion: '3.0.7', connectors: ['Faulted', 'Available'], kw: 0 },
];

export const demoTx = [
  { id: '10482', chargePointId: 'BLR-MG-001', evseId: 1, idToken: 'RFID-8841', startTime: '14:02', energyWh: 12400, cost: 186, status: 'active' },
  { id: '10483', chargePointId: 'BLR-MG-002', evseId: 1, idToken: 'APP-u1932', startTime: '14:20', energyWh: 21900, cost: 328.5, status: 'active' },
  { id: '10484', chargePointId: 'BLR-MG-002', evseId: 2, idToken: 'RFID-2210', startTime: '14:31', energyWh: 9800, cost: 147, status: 'active' },
  { id: '10485', chargePointId: 'BLR-WF-007', evseId: 1, idToken: 'eMAID-IN*TRX*E1', startTime: '14:44', energyWh: 30200, cost: 453, status: 'active' },
  { id: '10470', chargePointId: 'BLR-KOR-014', evseId: 1, idToken: 'RFID-7001', startTime: '11:10', energyWh: 18200, cost: 273, status: 'completed' },
  { id: '10466', chargePointId: 'BLR-IND-021', evseId: 2, idToken: 'APP-u0457', startTime: '10:05', energyWh: 7100, cost: 106.5, status: 'faulted' },
];

export const demoTokens = [
  { idToken: 'RFID-8841', type: 'ISO14443', userId: 'Arjun K', groupIdToken: 'FLEET-A', status: 'Accepted', expiryDate: '2027-06-30' },
  { idToken: 'APP-u1932', type: 'Central', userId: 'Meera S', groupIdToken: '', status: 'Accepted', expiryDate: '' },
  { idToken: 'RFID-2210', type: 'ISO14443', userId: 'Van 4', groupIdToken: 'FLEET-A', status: 'Blocked', expiryDate: '2026-12-31' },
  { idToken: 'eMAID-IN*TRX*E1', type: 'eMAID', userId: 'Plug & Charge', groupIdToken: '', status: 'Accepted', expiryDate: '2028-01-01' },
];

export const demoAlarms = [
  { sev: 'critical', msg: 'Ground fault, connector 1', cp: 'BLR-IND-021', when: '8 min ago' },
  { sev: 'warning', msg: 'Offline for over 15 min', cp: 'BLR-HSR-003', when: '42 min ago' },
  { sev: 'info', msg: 'Firmware 3.1.1 pending', cp: 'BLR-MG-002', when: '2 h ago' },
];

export const demoTariffs = [
  { id: 't1', name: 'Standard AC', price: 15, note: 'Idle ₹2/min after 15 min · session fee ₹5 · GST 18%', sites: 4 },
  { id: 't2', name: 'Peak DC', price: 24, note: 'Mon–Fri 18:00–22:00 · idle ₹5/min', sites: 2 },
  { id: 't3', name: 'Fleet flat', price: 12, note: 'Token group FLEET-A', sites: 1 },
];

export const demoEnergy = [
  ['Mon', 310], ['Tue', 342], ['Wed', 298], ['Thu', 376], ['Fri', 401], ['Sat', 265], ['Today', 412],
];

export const demoCommands = [
  { commandId: 'c3', ocppAction: 'RemoteStartTransaction', status: 'accepted', createdAt: '2026-12-13T14:10:02Z', response: { status: 'Accepted' } },
  { commandId: 'c2', ocppAction: 'Reset', status: 'accepted', createdAt: '2026-12-13T13:40:11Z', response: { status: 'Accepted' } },
  { commandId: 'c1', ocppAction: 'ChangeConfiguration', status: 'rejected', createdAt: '2026-12-13T12:02:55Z', response: { status: 'NotSupported' } },
];

export const demoReservations = [
  { id: 301, cp: 'BLR-MG-001', evse: 2, token: 'APP-u1932', expires: '15:30', status: 'Reserved' },
  { id: 299, cp: 'BLR-WF-007', evse: 1, token: 'RFID-8841', expires: '13:00', status: 'Used' },
  { id: 297, cp: 'BLR-KOR-014', evse: 1, token: 'APP-u0457', expires: '11:00', status: 'Expired' },
];

export const demoCdrs = [
  { id: 'CDR-9921', start: '13 Dec 14:02', kwh: 12.4, total: 186, token: 'RFID-8841' },
  { id: 'CDR-9920', start: '13 Dec 11:10', kwh: 18.2, total: 273, token: 'RFID-7001' },
  { id: 'CDR-9919', start: '13 Dec 10:05', kwh: 7.1, total: 106.5, token: 'APP-u0457' },
];
