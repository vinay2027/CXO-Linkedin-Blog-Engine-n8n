// Workflow: Blog-Engine · 05 Images (options, changes, finals)
// Node: Write image email

function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
const P = $('Plan').first().json;
const R = $('Image rows').first().json;
const saved = JSON.parse($('Save images').first().json.data || '[]');
const rows = saved.length ? saved : R.rows;
const S = $('Store image').all();
const cost = '$' + R.total.toFixed(2);
let html = '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px">';
let subject;
if (P.kind === 'final') {
  subject = '[Blog-Engine] Final images ready for #' + P.code + ': ' + P.title;
  html += '<p>Here are the high-resolution images for <b>' + esc(P.title) + '</b>, made from option ' + P.pick + '.</p>';
  rows.forEach(function (r) {
    const label = r.variant === 'wix' ? 'Website blog cover, 16:9' : 'LinkedIn post image, 4:5 portrait';
    html += '<h3 style="margin:18px 0 6px">' + label + '</h3><a href="' + r.public_url + '"><img src="' + r.public_url + '" style="max-width:' + (r.variant === 'wix' ? 640 : 420) + 'px;width:100%;border-radius:6px" alt="' + esc(r.alt_text) + '"></a><p style="margin:4px 0"><a href="' + r.public_url + '">Open full size</a></p>';
  });
  html += '<div style="background:#eef5ff;border-left:4px solid #2b6cb0;padding:10px 14px;margin-top:18px"><p style="margin:0 0 6px"><b>Ready to go live?</b> Reply to this email with <b>PUBLISH</b> as the first word. The article, with these images, then goes to your website and your LinkedIn, and you get both links by email. Nothing is posted before that.</p></div>';
  html += '<p><b>Want something different?</b> Reply starting with <b>FINAL ' + P.pick + ': your touch-ups</b> to redo these, or <b>IMAGE: your idea</b> for 3 new options.</p>';
} else {
  subject = '[Blog-Engine] Image options (round ' + P.round + ') for #' + P.code + ': ' + P.title;
  html += '<p>' + (P.pick ? 'Here are 3 variations of option ' + P.pick + (P.notes ? ' with your changes: <i>' + esc(P.notes) + '</i>' : '') : '3 low-resolution image options for <b>' + esc(P.title) + '</b>' + (P.notes ? ', following your direction: <i>' + esc(P.notes) + '</i>' : '')) + '.</p>';
  S.forEach(function (s, i) {
    const m = s.json.meta; const r = rows[i] || {};
    html += '<h3 style="margin:20px 0 6px">Option ' + m.option_no + '</h3><img src="' + r.public_url + '" style="max-width:560px;width:100%;border-radius:6px" alt="' + esc(m.concept) + '"><p style="margin:6px 0"><b>Idea:</b> ' + esc(m.concept) + '</p>';
    if (m.change_ideas && m.change_ideas.length) html += '<p style="margin:4px 0"><b>Change ideas:</b></p><ul style="margin:4px 0">' + m.change_ideas.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
  });
  html += '<div style="background:#eef5ff;border-left:4px solid #2b6cb0;padding:10px 14px;margin-top:18px"><p style="margin:0 0 6px"><b>Reply to this email, starting with one of these:</b></p><ul style="margin:0"><li><b>FINAL 2</b> : make option 2 in high resolution for LinkedIn and the website</li><li><b>IMAGE 2: warmer colors, add a sunrise</b> : 3 new variations of option 2 with your changes (you can use the change ideas above)</li><li><b>IMAGE: your idea</b> : 3 fresh options in a new direction</li></ul><p style="margin:6px 0 0">Any reply to this email only changes the images, never the article text.</p></div>';
}
html += '<p style="color:#777;font-size:12px;margin-top:16px">Model: Nano Banana 3 (Google). Cost of this round: ' + cost + '. AI-generated, no web images used.</p></div>';
return [{ json: { subject: subject, html: html } }];
