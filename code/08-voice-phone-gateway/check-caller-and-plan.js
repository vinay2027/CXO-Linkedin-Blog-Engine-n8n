// Workflow: Blog-Engine · 08 Voice line: phone gateway
// Node: Check caller and plan

// Voice-HQ: one phone line, one or more projects. The shared key is checked by the webhook's Header Auth credential.
// EDIT ME: the phone numbers allowed to use the line (last 10 digits).
const ALLOWED = ['5551234567'];
const PROJECTS = { blog: ['whats_new','read_draft','save_thought','save_reference','request_urgent','request_change','request_removal'] };
const b = $input.first().json.body || {};
const caller = String(b.caller_id || '').replace(/\D/g, '').slice(-10);
const project = String(b.project || 'blog').toLowerCase().trim();
const action = String(b.action || '').toLowerCase().trim();
const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const text = String(b.text || '').trim().slice(0, 4000);
const out = { conv: String(b.conversation_id || ''), caller, project, action, code, text, route: 'bad', err: '', path: '', body: '' };
if (!caller || ALLOWED.indexOf(caller) < 0) { out.route = 'denied'; return [{ json: out }]; }
if (!PROJECTS[project]) { out.err = 'Unknown project. Allowed: ' + Object.keys(PROJECTS).join(', '); return [{ json: out }]; }
if (PROJECTS[project].indexOf(action) < 0) { out.err = 'Unknown action for ' + project + '. Allowed: ' + PROJECTS[project].join(', '); return [{ json: out }]; }
const needCode = ['read_draft','request_change','request_removal'];
if (needCode.indexOf(action) >= 0 && code.length !== 6) { out.err = 'I need the 6-letter draft code. Ask the caller, or use whats_new to list drafts.'; return [{ json: out }]; }
const needText = ['save_thought','save_reference','request_urgent','request_change'];
if (needText.indexOf(action) >= 0 && !text) { out.err = 'Nothing to save yet. Ask what to save.'; return [{ json: out }]; }
if (action === 'whats_new') { out.route = 'blog_read'; out.path = 'articles?select=approval_code,title,status,version,created_at&order=created_at.desc&limit=5'; }
else if (action === 'read_draft') { out.route = 'blog_read'; out.path = 'articles?select=approval_code,title,status,version,body_md&approval_code=eq.' + code + '&limit=1'; }
else if (action === 'save_thought') { out.route = 'blog_write'; out.path = 'thoughts'; out.body = JSON.stringify({ body: text, channel: 'voice' }); }
else if (action === 'save_reference') { const m = text.match(/https?:\/\/\S+/); out.route = 'blog_write'; out.path = 'references_inbox'; out.body = JSON.stringify({ url: m ? m[0] : null, note: text, channel: 'voice' }); }
else {
  const intent = action === 'request_urgent' ? 'urgent' : (action === 'request_change' ? 'changes' : 'remove');
  out.route = action === 'request_urgent' ? 'blog_urgent' : 'blog_write'; out.path = 'commands_log';
  out.body = JSON.stringify({ channel: 'voice', sender: 'Voice-HQ phone', subject: code ? ('#' + code) : null, raw_text: text, intent, result: action === 'request_urgent' ? 'voice: urgent draft started' : 'voice request: confirm by email' });
}
return [{ json: out }];
