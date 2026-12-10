// Workflow: Blog-Engine · 09 Voice line: call recap email
// Node: Build recap request

const call = $('Check caller and read transcript').first().json;
const acts = $input.all().map(i => i.json).filter(r => r && r.project);
const actText = acts.map(a => '- [' + a.project + '] ' + a.action + ': ' + (a.text || '') + ' => ' + (a.result || '').slice(0, 200)).join('\n') || '(no tool actions)';
const sys = 'You write call recaps for the owner of this phone line. The call was about the "blog" project (an AI-assisted thought-leadership blog). Use only what is in the transcript and the action log; never invent. Return JSON only: {"blog": null or {"summary": "3-6 short sentences", "saved": ["things saved"], "requests": ["requests made"], "follow_ups": ["what the owner still needs to do, e.g. reply by email to approve"]}}. Use null if the blog was not discussed. Remind in follow_ups that approvals, changes and removals are confirmed by email only.';
const user = 'ACTION LOG (what the tools actually did):\n' + actText + '\n\nTRANSCRIPT:\n' + call.transcript;
return [{ json: { acts, req: { model: 'google/gemini-3.8-flash', max_tokens: 8000, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] } } }];
