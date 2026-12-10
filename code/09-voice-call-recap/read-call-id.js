// Workflow: Blog-Engine · 09 Voice line: call recap email
// Node: Read call id

// The shared key is checked by the webhook's Header Auth credential.
const b = $input.first().json.body || {};
const d = b.data || {};
const conv = String(d.conversation_id || '').replace(/[^A-Za-z0-9_-]/g, '');
if (b.type !== 'post_call_transcription' || !conv) return [];
d.conv = conv;
return [{ json: d }];
