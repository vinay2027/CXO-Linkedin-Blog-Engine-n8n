// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Write blocked report


function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
const st = $('Read fact-check 2').first().json.state; const S = st.settings;
const label = S.post_type === 'learning' ? 'Personal learning' : 'Book review';
const html = '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:760px"><p><b>' + label + ' draft #' + S.code + ' did not pass the fact-check twice, so it was not sent for approval.</b></p>' +
  '<p>What the fact-checker still flagged:</p><ul>' + st.problems.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
  '<p>You can reply <b>CHANGES:</b> with corrections or more detail and I will revise and re-check it, or send the ' + (S.post_type === 'learning' ? 'LEARNING' : 'BOOK') + ' email again with more detail.</p>' +
  '<h3>The blocked draft</h3><div style="border:1px solid #ddd;border-radius:6px;padding:12px 16px"><h2>' + esc(st.draft.title) + '</h2><pre style="white-space:pre-wrap;font-family:inherit">' + esc(st.draft.body_md.replace(/\s*\[\[(S|P):[^\]]+\]\]/g, '')) + '</pre></div></div>';
return [{ json: { subject: '[Blog-Engine] ' + label + ' draft #' + S.code + ' blocked by fact-check: ' + st.draft.title, html: html,
  article: { approval_code: S.code, status: 'failed_verification', urgent: false, title: st.draft.title || S.subject, body_md: st.draft.body_md, linkedin_text: '', post_type: S.post_type, input_text: S.input, subject: S.subject, meta: { problems: st.problems }, wix_category: 'Thoughts' } } }];
