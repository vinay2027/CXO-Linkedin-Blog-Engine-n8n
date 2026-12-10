// Workflow: Blog-Engine · 06 Publish (Wix + LinkedIn)
// Node: Write dry-run email

function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
const P = $('Prepare').first().json; const W = $('Read Wix result').first().json;
return [{ json: { subject: '[Blog-Engine] Dry run #' + P.article.code + ': ' + P.article.title, html: '<div style="font-family:Arial,sans-serif;font-size:14px"><p>Dry run: a Wix DRAFT (not published) was created, id ' + esc(W.postId) + '. LinkedIn was skipped.</p><pre style="white-space:pre-wrap">' + esc(P.li_body + P.li_tail) + '</pre></div>' } }];
