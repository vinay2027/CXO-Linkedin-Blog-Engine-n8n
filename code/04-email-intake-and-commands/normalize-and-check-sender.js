// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Normalize and check sender


const j = $input.first().json || {};
const src = (j.headers && j.body && typeof j.body === 'object') ? j.body : j;
const m = String(src.from || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
const from = m ? m[0].toLowerCase() : '';
const subject = String(src.subject || '');
let body = String(src.body || '').replace(/\r/g, '');
if (/<[a-z][\s\S]*>/i.test(body)) body = body.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const cut = body.search(/\n\s*(On [^\n]{5,200}wrote:|-{2,}\s*Original Message|From:\s[^\n]*(blog-bot@|Blog-Engine)|>)/i);
if (cut > 0) body = body.slice(0, cut);
body = body.trim().slice(0, 8000);
const code = (subject.match(/#([A-HJ-NP-Z2-9]{6})\b/) || [])[1] || '';
const allowed = from === 'you@example.com' && /blog-engine/i.test(subject);
const first = ((body.match(/^\s*([A-Za-z]+)/) || [])[1] || '').toUpperCase();
if (!allowed) return [];
return [{ json: { from: from, subject: subject, body: body, code: code, first: first } }];
