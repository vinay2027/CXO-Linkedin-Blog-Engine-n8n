// Workflow: Blog-Engine · 11 Final editor (humanizer + compelling check)
// Node: Add tone duties

// Tone editor duties folded into the final editor pass (one LLM call instead of tone + humanizer).
const j = JSON.parse(JSON.stringify($input.first().json));
const pt = String((j.input && j.input.post_type) || 'industry');
let T = '';
if (pt === 'industry') T = 'TONE EDITOR DUTIES (this pass replaces the separate tone editor): make the article warm, engaging and professional for the target reader on LinkedIn, in the author\'s operator voice (rule 10), and remove every word, phrase and dash banned in rule 13. Follow rule 3: a strong opening hook (rule 12), data used to build credibility, balanced visual, auditory and kinesthetic language, a peer-to-peer voice, and a closing question. If it reads dry or like a report, rewrite sentences to bring it to life. Still no new facts, names, numbers or quotes, and every tag stays exactly as written.';
else if (pt === 'learning') T = 'TONE EDITOR DUTIES (this pass replaces the separate tone editor): make this personal learning post warm, sincere and readable on LinkedIn, in the author\'s own first-person voice, grateful and never preachy. Remove every banned word, phrase and dash. Keep the hook strong. Still no new facts, names, numbers, quotes or events, and every tag stays exactly as written.';
else if (pt === 'book_review') T = 'TONE EDITOR DUTIES (this pass replaces the separate tone editor): keep it warm, sincere and grateful, and keep the author\'s own wording and opinions; only smooth the flow and remove banned words and dashes.';
if (T && j.req && j.req.messages && j.req.messages[0]) {
  const s = String(j.req.messages[0].content);
  const k = s.lastIndexOf('\n\nReturn JSON only');
  j.req.messages[0].content = k > 0 ? s.slice(0, k) + '\n\n' + T + s.slice(k) : s + '\n\n' + T;
}
return [{ json: j }];
