// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Decide

function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
const n = $('Normalize and check sender').first().json;
const R = $('Read orchestrator').first().json; const o = R.o || {};
const C = $('Ask orchestrator').first().json.ctx || {};
const arts = (function () { try { return JSON.parse($input.first().json.data || '[]'); } catch (e) { return []; } })(); const a = arts[0] || null;
const d = { topic: String(o.topic || ''), change_request: String(o.change_request || ''), reply: String(o.reply || ''), personal: null, mem: null };
const A2I = { article: 'urgent', personal: 'personal', save: 'save', changes: 'changes', approve: 'approve', reject: 'reject', remove: 'remove', images: 'image', publish: 'publish', rule: 'memory', status: 'status', ask: 'ask', answer: 'question' };
let intent = A2I[o.action] || 'question';
// Keyword commands (first word) always win
const kw = { APPROVE: 'approve', APPROVED: 'approve', REJECT: 'reject', REJECTED: 'reject', CHANGES: 'changes', CHANGE: 'changes', REMOVE: 'remove', DELETE: 'remove', URGENT: 'urgent', IMAGE: 'image', IMAGES: 'image', FINAL: 'image', PUBLISH: 'publish', STATUS: 'status' };
if (kw[n.first]) intent = kw[n.first];
const imgMail = /(image options|final images|\]\s*images\b)/i.test(n.subject || '');
if (imgMail && !(kw[n.first] && kw[n.first] !== 'changes') && intent !== 'status') { if (!kw[n.first] && /\b(publish|post it|go live|looks good|approved?)\b/i.test(n.body)) { intent = 'question'; d.reply = 'Nothing was changed or posted. To publish, reply to the final images email with PUBLISH as the first word. To finish an option, reply FINAL and its number.'; } else { intent = 'image'; } }
// LEARNING / BOOK and RULE / RULES / FORGET keywords (deterministic)
const subjClean = String(n.subject || '').replace(/^\s*((re|fw|fwd)\s*:\s*)+/i, '').replace(/\[Blog-Engine\]\s*/i, '').replace(/\[TEST\]\s*/i, '').replace(/\bR-\d+\b:?\s*/i, '').trim();
function cmdOf(s) { const m = String(s || '').match(/^\s*([A-Za-z]+)(\s*:)?/); if (!m) return ''; const w = m[1]; return (m[2] || w === w.toUpperCase()) ? w.toUpperCase() : ''; }
const PK = { LEARNING: 'learning', LEARNED: 'learning', LEARNT: 'learning', BOOK: 'book_review' };
const MK = { RULE: 'add', RULES: 'list', FORGET: 'forget' };
const bCmd = cmdOf(n.body), sCmd = n.code ? '' : cmdOf(subjClean);
const afterCmd = function (s) { return String(s || '').replace(/^\s*[A-Za-z]+\s*[:\-]?\s*/, ''); };
let earlyNote = '';
if (PK[sCmd] || PK[bCmd]) {
  const pt = PK[sCmd] || PK[bCmd]; let subj = '', input = '';
  if (PK[sCmd]) { subj = afterCmd(subjClean).trim(); input = PK[bCmd] ? afterCmd(n.body).trim() : n.body.trim(); }
  else { const rest = afterCmd(n.body); const nl = rest.indexOf('\n'); subj = (nl > 0 ? rest.slice(0, nl) : rest).trim(); input = nl > 0 ? rest.slice(nl + 1).trim() : ''; }
  d.personal = { post_type: pt, subject: subj.replace(/\s+/g, ' ').slice(0, 200), input_text: input.slice(0, 8000) }; intent = 'personal';
} else if (MK[bCmd] || MK[sCmd]) {
  const op = MK[bCmd] || MK[sCmd]; const txt = (MK[bCmd] ? afterCmd(n.body) : (afterCmd(subjClean) + '\n' + n.body)).trim();
  if (op === 'add') { let kind = 'standing_rule', body = txt; const km = body.match(/^(image|images|image style)\s*:\s*/i); if (km) { kind = 'image_style'; body = body.slice(km[0].length); } d.mem = { op: 'add', kind: kind, body: body.trim().slice(0, 1500) }; }
  else if (op === 'forget') { d.mem = { op: 'forget', no: Number((txt.match(/\d+/) || [])[0] || 0) }; }
  else d.mem = { op: 'list' };
  intent = 'memory';
} else if (intent === 'personal') {
  const p = o.personal || {}; d.personal = { post_type: p.post_type === 'book_review' ? 'book_review' : 'learning', subject: String(p.subject || '').slice(0, 200), input_text: String(p.input_text || n.body).slice(0, 8000) };
} else if (intent === 'memory') {
  const r0 = o.rule || {}; d.mem = r0.op === 'forget' ? { op: 'forget', no: Number(r0.no || 0) } : (r0.op === 'add' ? { op: 'add', kind: r0.kind === 'image_style' ? 'image_style' : 'standing_rule', body: String(r0.body || '').slice(0, 1500) } : { op: 'list' });
}
if (intent === 'personal') { const p = d.personal; if (!p.subject) earlyNote = p.post_type === 'learning' ? 'Who is this learning about? Tell me the person\'s full name and I will start.' : 'Which book is it? Tell me the title and author and I will start.'; else if (p.input_text.replace(/\s+/g, ' ').trim().length < 15) earlyNote = 'What is the idea? One line is enough: ' + (p.post_type === 'learning' ? 'what you learned from ' + p.subject + '.' : 'what the book ' + p.subject + ' taught you.') + ' I will research and build the rest.'; }
if (intent === 'memory') { const m = d.mem; if (m.op === 'add' && m.body.length < 5) earlyNote = 'What is the rule? Example: RULE: never use the word journey.'; if (m.op === 'forget' && !m.no) earlyNote = 'Which number should I forget? Reply RULES to see the numbered list, then FORGET and the number.'; }
if (earlyNote) { intent = 'ask'; o.question = earlyNote; }
// AI budget used up: AI-powered commands cannot run, so say so instead of promising work.
if (/budget|limit exceeded|credit|insufficient/i.test(R.err || '') && ['image', 'changes', 'urgent', 'personal'].indexOf(intent) >= 0) { intent = 'question'; d.reply = String(o.reply || ''); }
let route = 'reply', note = '', status = null, state = 'done', img = null;
if (intent === 'publish' && n.first !== 'PUBLISH') { intent = 'question'; d.reply = 'To be safe, publishing needs the word PUBLISH as the first word of your reply to the final images email. Nothing was posted.'; }
if (intent === 'approve' && n.first.indexOf('APPROV') !== 0) { intent = 'question'; d.reply = 'It sounds like you want to approve. To be safe, approvals need the word APPROVE as the first word of your reply to the draft email. Nothing was approved yet.'; }
if (intent === 'remove' && ['REMOVE', 'DELETE'].indexOf(n.first) < 0) { intent = 'question'; d.reply = 'To be safe, removing needs REMOVE as the first word of your reply to the draft email, with the full title in the subject. Nothing was removed.'; }
const needArt = ['approve', 'changes', 'reject', 'remove', 'image', 'publish'].indexOf(intent) >= 0;
const tag = a ? '#' + a.approval_code + ' (' + (a.title || 'untitled') + ')' : '';
if (needArt && !a) { intent = 'ask'; o.question = 'Which draft is this about? Please reply to the draft email itself so the subject keeps its #CODE.'; }
else if (intent === 'approve') { if (a.status === 'awaiting_approval') { route = 'status'; status = 'approved'; state = 'working'; note = 'Approved draft ' + tag + '. Next, 3 image options for it will reach you by email in about a minute. Nothing is posted until you reply PUBLISH to the final images email.'; } else { note = 'Draft ' + tag + ' is ' + a.status.replace(/_/g, ' ') + ', so there was nothing to approve.'; } }
else if (intent === 'reject') { route = 'status'; status = 'rejected'; note = 'Rejected draft ' + tag + '. It will not be published.'; }
else if (intent === 'remove') { if (!a.title || norm(n.subject).indexOf(norm(a.title)) < 0) { note = 'Nothing was removed. As a safety check, a REMOVE needs the full article title in the subject line, along with #' + a.approval_code + '. Reply to the draft email (its subject already has both) and start with REMOVE.'; } else { route = 'status'; status = 'removed'; note = 'Marked ' + tag + ' as removed. It will not be published. If it is already live, take it down by hand on your website and LinkedIn.'; } }
else if (intent === 'changes') { const req = String(d.change_request || n.body.replace(/^\s*changes?\s*:?\s*/i, '')).trim(); if (!req) { intent = 'ask'; o.question = 'What would you like changed in ' + tag + '?'; } else { route = 'changes'; state = 'working'; d.change_request = req; } }
else if (intent === 'urgent') {
  if (!d.topic && !o.own_thought) d.topic = n.body.replace(/^\s*urgent\s*:?\s*/i, '').trim().slice(0, 500);
  route = 'urgent'; state = 'working'; d.topic = d.topic.slice(0, 500);
  d.own_thought = String(o.own_thought || '').slice(0, 6000); d.instructions = String(o.instructions || '').slice(0, 4000); d.want_report = !!o.want_report;
  note = 'Started: I am researching and writing ' + (d.own_thought ? 'a post built on your own thought' : 'an article') + (d.topic ? ' on: ' + d.topic : '') + '.' + (d.instructions ? ' Your instructions go to the writer word for word: "' + d.instructions.slice(0, 400) + '".' : '') + (d.want_report ? ' A research report on what your voices said comes with the draft.' : '') + ' The draft usually reaches you within 15 minutes. If it cannot be written, you will get an email saying why, with this request number.';
}
else if (intent === 'image') { if (['approved', 'published'].indexOf(a.status) < 0) { note = 'Images are made after the text is approved. Draft ' + tag + ' is ' + a.status.replace(/_/g, ' ') + '. Reply APPROVE to the draft email first.'; } else { const ib = n.body.replace(/^\s*changes?\s*:?\s*/i, ''); const im = ib.match(/^\s*(images?|final)\b\s*(?:option\s*)?#?([1-3])?\s*[:.,-]?\s*([\s\S]*)$/i); img = im ? { mode: /^final/i.test(im[1] || '') ? 'final' : 'revise', pick: im[2] || '', notes: String(im[3] || '').trim().slice(0, 2000) } : { mode: 'revise', pick: '', notes: ib.trim().slice(0, 2000) }; if (img.mode === 'final' && !img.pick) { intent = 'ask'; o.question = 'Which option should I finish? Reply FINAL 1, FINAL 2 or FINAL 3.'; img = null; } else { route = 'images'; state = 'working'; note = img.mode === 'final' ? 'Finishing image option ' + img.pick + ' for ' + tag + '. The final images email comes in a few minutes.' : 'Making new image options for ' + tag + '. They come by email in a few minutes.'; } } }
else if (intent === 'publish') { if (a.status !== 'approved') { note = 'Draft ' + tag + ' is ' + a.status.replace(/_/g, ' ') + ', so nothing was published. Only an approved draft can be published.'; } else if (a.image_status !== 'final') { note = 'The final images for ' + tag + ' are not ready yet, so nothing was published. Reply to the image email with FINAL and the option number first.'; } else if (a.wix_post_id) { note = tag + ' is already on your website, so nothing more was posted.'; } else { route = 'publish'; state = 'working'; note = 'Publishing ' + tag + ' to your website and your LinkedIn now. You will get an email with both links in a few minutes.'; } }
else if (intent === 'personal') { route = 'personal'; state = 'working'; d.instructions = String(o.instructions || '').slice(0, 3000); note = 'Started: I am researching and writing your ' + (d.personal.post_type === 'learning' ? 'personal learning post about ' : 'book review of ') + d.personal.subject + '. ' + (d.instructions ? 'Your instructions go to the writer word for word. ' : '') + 'The draft usually reaches you within 15 minutes. It goes to the Thoughts section of your website and your LinkedIn only after APPROVE, images and PUBLISH.'; }
else if (intent === 'memory') { route = 'memory'; }
else if (intent === 'save') { route = 'save'; }
else if (intent === 'status') { note = d.reply || 'Here is where everything stands.'; }
else if (intent === 'ask') { state = 'waiting_on_author'; note = String(o.question || 'Could you tell me a bit more about what you would like?'); }
else { note = d.reply || 'Got it.'; }
if (intent === 'ask') { route = 'reply'; state = 'waiting_on_author'; note = String(o.question || note); }
const thoughts = (o.thoughts || []).map(function (t) { return String(t).trim(); }).filter(function (t) { return t.length > 3; }).slice(0, 10);
const bodyUrls = n.body.match(/https?:\/\/[^\s<>"')\]]+/g) || [];
const refs = []; const seen = {};
(o.references || []).forEach(function (x) { const u = String(x.url || '').replace(/[.,;]+$/, ''); if (u && n.body.indexOf(u) >= 0 && !seen[u]) { seen[u] = 1; refs.push({ url: u, note: String(x.note || '') }); } });
bodyUrls.forEach(function (u) { u = u.replace(/[.,;]+$/, ''); if (!seen[u]) { seen[u] = 1; refs.push({ url: u, note: '' }); } });
if (route === 'save' && !thoughts.length && !refs.length) { route = 'reply'; note = 'I did not find a thought or a link to save in that email, so nothing was saved.'; }
// Status list from the request log
let statusHtml = '';
if (intent === 'status' || intent === 'question' || intent === 'ask') {
  const open = (C.open_requests || []);
  if (intent === 'status' || /\b(status|update|progress|happen|where)\b/i.test(n.body)) {
    statusHtml = '<h3>Open requests</h3>' + (open.length ? '<ul>' + open.map(function (x) { return '<li><b>R-' + x.id + '</b> ' + esc(x.summary || x.action || '') + ' : <i>' + esc(String(x.state).replace(/_/g, ' ')) + '</i>' + (x.approval_code ? ' (draft #' + esc(x.approval_code) + ')' : '') + (x.note ? '<br><span style="color:#666">' + esc(x.note) + '</span>' : '') + '</li>'; }).join('') + '</ul>' : '<p>No open requests.</p>');
  }
}
const related = Number(o.related_request || n.ref || 0) || null;
const relRow = related ? ((C.recent_requests || []).concat(C.referenced ? [C.referenced] : []).find(function (x) { return x && x.id === related; }) || null) : null;
const closeRel = !!(related && o.close_related && relRow && ['waiting_on_author', 'failed', 'received'].indexOf(relRow.state) >= 0 && ['urgent', 'personal', 'changes', 'save'].indexOf(intent) >= 0);
const reqRow = { channel: 'email', subject: n.subject, body: (n.body + (n.quoted ? '\n\n[quoted]\n' + n.quoted.slice(0, 1500) : '')).slice(0, 9000), action: route === 'reply' ? intent : (route === 'status' && status === 'approved' ? 'images' : route), summary: String(o.summary || '').slice(0, 300), instructions: d.instructions || '', own_thought: d.own_thought || '', state: state, article_id: a ? a.id : '', related_to: related || '', close_related: closeRel ? 'done' : '', is_test: !!n.is_test, note: R.err ? 'Orchestrator error: ' + R.err : '', cost: R.cost || {} };
return [{ json: { route: route, intent: intent, status: status, state: state, note: note, statusHtml: statusHtml, article: a, data: d, img: img, thoughts: thoughts, refs: refs, mail: n, cost: R.cost || {}, request: reqRow,
  log: { channel: 'email', sender: n.from, subject: n.subject, raw_text: n.body.slice(0, 4000), intent: intent, article_id: a ? a.id : null, result: route + (status ? ':' + status : '') } } }];