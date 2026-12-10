// Workflow: Blog-Engine · 09 Voice line: call recap email
// Node: Check caller and read transcript

// EDIT ME: same allowed numbers as the phone gateway (last 10 digits). Other callers get no recap.
const ALLOWED = ['5551234567'];
const c = $input.first().json || {};
const md = c.metadata || {};
const pc = md.phone_call || {};
const caller = String(pc.external_number || '').replace(/\D/g, '').slice(-10);
if (!caller || ALLOWED.indexOf(caller) < 0) return [];
const lines = (c.transcript || []).filter(t => t && t.message).map(t => (t.role === 'agent' ? 'Agent: ' : 'Caller: ') + t.message);
const started = md.start_time_unix_secs ? new Date(md.start_time_unix_secs * 1000) : new Date();
return [{ json: {
  conv: c.conversation_id || $('Read call id').first().json.conv,
  transcript: lines.join('\n').slice(0, 60000),
  summary: (c.analysis && c.analysis.transcript_summary) || '',
  minutes: Math.round((md.call_duration_secs || 0) / 6) / 10,
  when: started.toLocaleString('en-CA', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' })
} }];
