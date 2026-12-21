// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Plan memory change

const D = $('Decide').first().json; const m = D.data.mem || { op: 'list' };
const base = 'https://YOUR_PROJECT_REF.supabase.co/rest/v1/memory_notes';
if (m.op === 'add') return [{ json: { op: 'add', method: 'POST', url: base, send: true, body: JSON.stringify({ kind: m.kind, body: m.body, source: 'email', active: true }) } }];
if (m.op === 'forget') return [{ json: { op: 'forget', no: m.no, method: 'PATCH', url: base + '?no=eq.' + m.no + '&kind=neq.house_rule&active=eq.true', send: true, body: JSON.stringify({ active: false }) } }];
return [{ json: { op: 'list', method: 'GET', url: base + '?select=no,kind,body&active=eq.true&kind=neq.house_rule&order=no', send: false, body: '{}' } }];
