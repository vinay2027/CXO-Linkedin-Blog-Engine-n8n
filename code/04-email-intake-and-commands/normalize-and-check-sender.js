// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Normalize and check sender

const j = $input.first().json || {};
const src = (j.headers && j.body && typeof j.body === 'object') ? j.body : j;
const m = String(src.from || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
const from = m ? m[0].toLowerCase() : '';
const subject = String(src.subject || '');
let body = String(src.body || '').replace(/\r/g, '');
if (/<[a-z][\s\S]*>/i.test(body)) body = body.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
let quoted = '';
const cut = body.search(/\n\s*(On [^\n]{5,200}wrote:|-{2,}\s*Original Message|From:\s[^\n]*(blog-bot@|Blog-Engine)|>)/i);
if (cut > 0) { quoted = body.slice(cut).replace(/^\s*>\s?/gm, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 2500); body = body.slice(0, cut); }
body = body.trim().slice(0, 8000);
const code = (subject.match(/#([A-HJ-NP-Z2-9]{6})\b/) || [])[1] || '';
const rm = (subject + '\n' + body).match(/\bR-(\d{1,7})\b/i) || quoted.match(/\bR-(\d{1,7})\b/i);
const ref = rm ? Number(rm[1]) : null;
const is_test = /\[TEST\]/i.test(subject);
const allowed = ['you@example.com', 'you@yourcompany.com'].indexOf(from) >= 0 && /blog-engine/i.test(subject);
let first = ((body.replace(/^[\s*_~>]+/, '').match(/^([A-Za-z]+)/) || [])[1] || '').toUpperCase();
// On an image email, REJECT means "new image options", never "reject the article".
if (/(image options|final images|\]\s*images\b)/i.test(subject) && ['REJECT', 'REJECTED', 'NO'].indexOf(first) >= 0) { body = body.replace(/^[\s*_~>]*[A-Za-z]+[\s*_~]*[:\-]?\s*/, 'IMAGE '); first = 'IMAGE'; }
// Only the exact word REJECT rejects a draft. A one-word "Rejected" reply is ambiguous (2026-12-21: they meant their change had been rejected).
if (first === 'REJECTED' && body.replace(/[^A-Za-z]/g, '').toUpperCase() === 'REJECTED') { body = 'Rejected. [System note: the author replied with only the word "Rejected". This is NOT a REJECT command; they may mean that their requested change was rejected or not handled. Do not reject the draft. If their earlier change request is in the history, re-run it; otherwise ask them what they want.]'; first = ''; }
if (!allowed) return [];
return [{ json: { from: from, subject: subject, body: body, quoted: quoted, code: code, ref: ref, is_test: is_test, first: first } }];
