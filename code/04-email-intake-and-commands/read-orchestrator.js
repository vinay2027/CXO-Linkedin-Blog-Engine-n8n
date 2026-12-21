// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Read orchestrator

const r = $input.first().json; const n = $('Normalize and check sender').first().json;
let o = null, err = '';
const apiErr = r.error ? String((r.error && (r.error.description || r.error.message)) || JSON.stringify(r.error)).slice(0, 400) : '';
const budget = /budget|limit exceeded|credit|insufficient/i.test(apiErr);
try { if (apiErr) throw new Error(apiErr); const c = r.choices[0].message; let t = String(c.content || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); o = JSON.parse(t.slice(s, e + 1)); } catch (e) { err = String(e.message || e).slice(0, 300); }
if (apiErr) err = 'Model call failed: ' + apiErr;
if (!o) o = { action: 'answer', summary: 'Could not read the email', reply: budget ? 'I could not work on this email: the monthly AI budget on OpenRouter is used up (the $25 member guardrail), so every AI step (thinking, writing, images) is blocked until it is raised or resets on the 1st. Nothing was started. Raise it at https://openrouter.ai/settings/keys and send the email again.' : 'Sorry, I could not process that email just now (my reasoning step failed). Nothing was started. Please send it again.' };
const strict = ['approve', 'publish', 'remove'];
let code = n.code || '';
if (!code && o.approval_code && strict.indexOf(o.action) < 0 && /^[A-HJ-NP-Z2-9]{6}$/.test(String(o.approval_code).replace('#', ''))) code = String(o.approval_code).replace('#', '');
const u = r.usage || {};
return [{ json: { o: o, err: err, code: code, cost: { agent: 'orchestrator', model: r.model || '', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) } } }];
