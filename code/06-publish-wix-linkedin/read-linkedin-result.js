// Workflow: Blog-Engine · 06 Publish (Wix + LinkedIn)
// Node: Read LinkedIn result

const P = $('Prepare').first().json;
const W = $('Read Wix result').first().json;
const r = $input.first().json;
const urn = (r.headers && (r.headers['x-restli-id'] || r.headers['x-linkedin-id'])) || '';
if (!(r.statusCode >= 200 && r.statusCode < 300) || !urn) throw new Error('LinkedIn post failed (Wix post ' + W.url + ' is live): ' + JSON.stringify(r.body || r.data || r).slice(0, 600));
return [{ json: { urn: urn, li_url: 'https://www.linkedin.com/feed/update/' + urn + '/', wix_url: W.url, wix_id: W.postId } }];
