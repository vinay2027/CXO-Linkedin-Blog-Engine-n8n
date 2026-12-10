// Workflow: Blog-Engine · 06 Publish (Wix + LinkedIn)
// Node: Write published email

function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
const P = $('Prepare').first().json;
const S = $('Read LinkedIn result').first().json;
const html = '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px"><p><b>' + esc(P.article.title) + '</b> is live.</p><ul>' +
  '<li>Website: <a href="' + esc(S.wix_url) + '">' + esc(S.wix_url) + '</a></li>' +
  '<li>LinkedIn: <a href="' + esc(S.li_url) + '">' + esc(S.li_url) + '</a></li></ul>' +
  (P.mentioned.length ? '<p>Tagged on LinkedIn: ' + esc(P.mentioned.join(', ')) + '</p>' : '<p>No one was tagged as a clickable mention yet (LinkedIn needs each person\'s member ID; names appear as plain text).</p>') +
  '<p>To take it down later, reply with REMOVE and keep the full title in the subject.</p></div>';
return [{ json: { subject: '[Blog-Engine] Published #' + P.article.code + ': ' + P.article.title, html: html } }];
