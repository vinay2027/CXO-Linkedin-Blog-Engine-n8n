// Workflow: Blog-Engine · 08 Voice line: phone gateway
// Node: Write the answer

const p = $('Check caller and plan').first().json;
const items = $input.all().map(i => i.json);
const first = items[0] || {};
let r = '';
if (p.route === 'denied') r = 'not allowed';
else if (p.route === 'bad') r = p.err;
else if (first.error) r = 'That did not work (' + String(first.error.message || first.error).slice(0, 120) + '). Say it is noted for the recap.';
else {
  let rows = [];
  if (p.route === 'blog_read') { try { rows = JSON.parse(first.data || '[]'); } catch (e) { rows = []; } }
  if (p.action === 'whats_new') r = rows.length ? 'Latest blog drafts (newest first): ' + rows.map(x => '#' + x.approval_code + ' "' + (x.title || 'untitled') + '", ' + x.status + ', version ' + x.version + ', ' + String(x.created_at).slice(0, 10)).join('; ') + '.' : 'No blog drafts yet.';
  else if (p.action === 'read_draft') { const a = rows[0]; r = a ? ('Draft #' + a.approval_code + ' "' + (a.title || 'untitled') + '" (' + a.status + ', v' + a.version + '). Text: ' + String(a.body_md || '').replace(/\[\[S:[^\]]*\]\]/g, '').slice(0, 6000)) : 'No draft with code ' + p.code + '.'; }
  else if (p.action === 'save_thought') r = 'Saved as a blog thought. It will be used in coming articles for 4 months.';
  else if (p.action === 'save_reference') r = 'Saved to the blog reference inbox for the next article.';
  else if (p.action === 'request_urgent') r = 'Urgent article started. The draft will arrive by email in about 10 to 20 minutes for approval.';
  else if (p.action === 'request_change') r = 'Change request for #' + p.code + ' noted. It is in the recap email; reply CHANGES to the draft email to run it.';
  else if (p.action === 'request_removal') r = 'Removal request for #' + p.code + ' noted. Nothing is removed by phone; the recap email says how to confirm by email.';
}
return [{ json: { reply: r, conv: p.conv, project: p.project || '', action: p.action || '', text: (p.code ? '#' + p.code + ' ' : '') + p.text, route: p.route } }];
