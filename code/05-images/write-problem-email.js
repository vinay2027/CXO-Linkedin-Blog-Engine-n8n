// Workflow: Blog-Engine · 05 Images (options, changes, finals)
// Node: Write problem email

function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
const P = $input.first().json;
return [{ json: { subject: '[Blog-Engine] Images' + (P.code ? ' for #' + P.code + ': ' + P.title : ''), html: '<div style="font-family:Arial,sans-serif;font-size:14px">' + '<p>' + esc(P.message) + '</p></div>' } }];
