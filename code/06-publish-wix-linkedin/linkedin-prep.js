// Workflow: Blog-Engine · 06 Publish (Wix + LinkedIn)
// Node: LinkedIn prep

const P = $('Prepare').first().json;
const W = $('Read Wix result').first().json;
const init = JSON.parse($input.first().json.data || '{}');
const v = init.value || {};
if (!v.uploadUrl || !v.image) throw new Error('LinkedIn image upload could not start: ' + JSON.stringify(init).slice(0, 400));
function esc(s) { return String(s).replace(/([\\|{}@\[\]()<>#*_~])/g, '\\$1'); }
const commentary = P.li_body + (W.url ? '\n\n' + esc('Read the full article: ') + W.url : '') + P.li_tail;
// EDIT ME: your LinkedIn member URN (see docs/08-publishing.md).
const post = { author: 'urn:li:person:YOUR_LINKEDIN_MEMBER_ID', commentary: commentary, visibility: 'PUBLIC', distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] }, content: { media: { altText: String(P.li_img.alt_text || P.article.title).slice(0, 300), id: v.image } }, lifecycleState: 'PUBLISHED', isReshareDisabledByAuthor: false };
return [{ json: { uploadUrl: v.uploadUrl, image: v.image, post: post } }];
