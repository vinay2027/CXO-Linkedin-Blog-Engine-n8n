// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Settings

const j = $input.first().json || {};
const inp = (j.body && typeof j.body === 'object' && !j.post_type) ? j.body : j;
const type = /book/i.test(String(inp.post_type || '')) ? 'book_review' : 'learning';
const subject = String(inp.subject || '').replace(/\s+/g, ' ').trim().slice(0, 200);
const input = String(inp.input_text || '').trim().slice(0, 8000);
let person = '', book = '', author = '';
if (type === 'book_review') { const m = subject.match(/^(.*?)\s+by\s+(.+)$/i); book = (m ? m[1] : subject).replace(/^["'“]+|["'”]+$/g, '').trim(); author = m ? m[2].trim() : ''; }
else { person = subject.replace(/^["']|["']$/g, '').trim(); }
const links = [...new Set((input.match(/https?:\/\/[^\s<>"')\]]+/g) || []).map(function (u) { return u.replace(/[.,;]+$/, ''); }))].slice(0, 5);
const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)];
return [{ json: { post_type: type, subject: subject, input: input, person: person, book: book, author: author, links: links, code: c, today: new Date().toISOString().slice(0, 10), test: inp.test === true || inp.test === 'true' } }];
