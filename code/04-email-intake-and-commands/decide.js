// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Decide


const M = { opus: 'anthropic/claude-opus-5.5', fact: 'google/gemini-3.1-pro-preview', haiku: 'anthropic/claude-haiku-5.5' };
function answer(r) { const c = r && r.choices && r.choices[0] && r.choices[0].message; if (!c) throw new Error('Model gave no answer: ' + JSON.stringify(r).slice(0, 400)); return String(c.content || ''); }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) throw new Error('No JSON in model answer: ' + t.slice(0, 300)); return JSON.parse(t.slice(s, e + 1)); }
function cost(agent, r) { const u = (r && r.usage) || {}; return { agent: agent, model: (r && r.model) || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) }; }
function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }

const n = $('Normalize and check sender').first().json; const a = $('Ask classifier').first().json.article; const r = $input.first().json;
let d = {}; try { d = parseJ(answer(r)); } catch (e) { d = { intent: 'question', reply: 'Sorry, I could not read that email. Could you send it again?' }; }
let intent = String(d.intent || 'question');
const kw = { APPROVE: 'approve', APPROVED: 'approve', REJECT: 'reject', REJECTED: 'reject', CHANGES: 'changes', CHANGE: 'changes', REMOVE: 'remove', DELETE: 'remove', URGENT: 'urgent', IMAGE: 'image', IMAGES: 'image', FINAL: 'image', PUBLISH: 'publish' };
if (kw[n.first]) intent = kw[n.first];
const imgMail = /(image options|final images|\]\s*images\b)/i.test(n.subject || '');
if (imgMail && !(kw[n.first] && kw[n.first] !== 'changes')) { if (!kw[n.first] && /\b(publish|post it|go live|looks good|approved?)\b/i.test(n.body)) { intent = 'question'; d.reply = 'Nothing was changed or posted. To publish, reply to the final images email with PUBLISH as the first word. To finish an option, reply FINAL and its number.'; } else { intent = 'image'; } }
let route = 'reply', note = '', status = null;
if (intent === 'publish' && n.first !== 'PUBLISH') { intent = 'question'; d.reply = 'To be safe, publishing needs the word PUBLISH as the first word of your reply.'; }
if (intent === 'approve' && n.first.indexOf('APPROV') !== 0) { intent = 'question'; d.reply = 'It sounds like you may want to approve. To be safe, approvals need the word APPROVE as the first word of your reply.'; }
const needArt = ['approve', 'changes', 'reject', 'remove', 'image', 'publish'].indexOf(intent) >= 0;
let img = null;
const tag = a ? '#' + a.approval_code + ' (' + (a.title || 'untitled') + ')' : '';
if (needArt && !a) { note = 'I could not tell which draft this is about. Please reply to the draft email itself so the subject keeps its #CODE.'; }
else if (intent === 'approve') { if (a.status === 'awaiting_approval') { route = 'status'; status = 'approved'; note = 'Approved draft ' + tag + '. Next, 3 image options for it will reach you by email in about a minute. Nothing is posted until you reply PUBLISH to the final images email.'; } else { note = 'Draft ' + tag + ' is ' + a.status.replace(/_/g, ' ') + ', so there was nothing to approve.'; } }
else if (intent === 'reject') { route = 'status'; status = 'rejected'; note = 'Rejected draft ' + tag + '. It will not be published.'; }
else if (intent === 'remove') { if (!a.title || norm(n.subject).indexOf(norm(a.title)) < 0) { note = 'Nothing was removed. As a safety check, a REMOVE needs the full article title in the subject line, along with #' + a.approval_code + '. Reply to the draft email (its subject already has both) and start with REMOVE.'; } else { route = 'status'; status = 'removed'; note = 'Marked ' + tag + ' as removed. It will not be published. If it is already live, take it down by hand on your website and LinkedIn.'; } }
else if (intent === 'changes') { const req = String(d.change_request || n.body.replace(/^\s*changes?\s*:?\s*/i, '')).trim(); if (!req) { note = 'What would you like changed in ' + tag + '?'; } else { route = 'changes'; d.change_request = req; } }
else if (intent === 'urgent') { route = 'urgent'; d.topic = String(d.topic || n.body.replace(/^\s*urgent\s*:?\s*/i, '')).trim().slice(0, 500); note = 'On it. I am researching and writing an urgent article' + (d.topic ? ' on: ' + d.topic : '') + '. The draft will reach you by email for approval, usually within 15 minutes.'; }
else if (intent === 'image') { if (['approved', 'published'].indexOf(a.status) < 0) { note = 'Images are made after the text is approved. Draft ' + tag + ' is ' + a.status.replace(/_/g, ' ') + '. Reply APPROVE to the draft email first.'; } else { const ib = n.body.replace(/^\s*changes?\s*:?\s*/i, ''); const im = ib.match(/^\s*(images?|final)\b\s*(?:option\s*)?#?([1-3])?\s*[:.,-]?\s*([\s\S]*)$/i); img = im ? { mode: /^final/i.test(im[1] || '') ? 'final' : 'revise', pick: im[2] || '', notes: String(im[3] || '').trim().slice(0, 2000) } : { mode: 'revise', pick: '', notes: ib.trim().slice(0, 2000) }; if (img.mode === 'final' && !img.pick) { note = 'Which option should I finish? Reply FINAL 1, FINAL 2 or FINAL 3.'; img = null; } else { route = 'images'; } } }
else if (intent === 'publish') { if (a.status !== 'approved') { note = 'Draft ' + tag + ' is ' + a.status.replace(/_/g, ' ') + ', so nothing was published. Only an approved draft can be published.'; } else if (a.image_status !== 'final') { note = 'The final images for ' + tag + ' are not ready yet, so nothing was published. Reply to the image email with FINAL and the option number first.'; } else if (a.wix_post_id) { note = tag + ' is already on your website, so nothing more was posted.'; } else { route = 'publish'; note = 'Publishing ' + tag + ' to your website and your LinkedIn now. You will get an email with both links in a few minutes.'; } }
else if (intent === 'save') { route = 'save'; }
else { note = d.reply || 'Got it.'; }
const thoughts = (d.thoughts || []).map(function (t) { return String(t).trim(); }).filter(function (t) { return t.length > 3; }).slice(0, 10);
const bodyUrls = n.body.match(/https?:\/\/[^\s<>"')\]]+/g) || [];
const refs = []; const seen = {};
(d.references || []).forEach(function (x) { const u = String(x.url || '').replace(/[.,;]+$/, ''); if (u && n.body.indexOf(u) >= 0 && !seen[u]) { seen[u] = 1; refs.push({ url: u, note: String(x.note || '') }); } });
bodyUrls.forEach(function (u) { u = u.replace(/[.,;]+$/, ''); if (!seen[u]) { seen[u] = 1; refs.push({ url: u, note: '' }); } });
if (route === 'save' && !thoughts.length && !refs.length) { route = 'reply'; note = 'I did not find a thought or a link to save in that email.'; }
return [{ json: { route: route, intent: intent, status: status, note: note, article: a, data: d, img: img, thoughts: thoughts, refs: refs, mail: n, cost: cost('intake', r),
  log: { channel: 'email', sender: n.from, subject: n.subject, raw_text: n.body.slice(0, 4000), intent: intent, article_id: a ? a.id : null, result: route + (status ? ':' + status : '') } } }];
