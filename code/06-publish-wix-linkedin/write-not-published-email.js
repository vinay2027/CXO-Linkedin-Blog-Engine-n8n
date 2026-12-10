// Workflow: Blog-Engine · 06 Publish (Wix + LinkedIn)
// Node: Write not-published email

function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
const P = $('Prepare').first().json;
return [{ json: { subject: '[Blog-Engine] Not published #' + P.article.code + ': ' + P.article.title, html: '<div style="font-family:Arial,sans-serif;font-size:14px"><p>Nothing was posted, because:</p><ul>' + P.problems.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>' } }];
