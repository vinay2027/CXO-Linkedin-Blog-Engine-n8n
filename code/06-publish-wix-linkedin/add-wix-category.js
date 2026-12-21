// Workflow: Blog-Engine · 06 Publish (Wix + LinkedIn)
// Node: Add Wix category

// EDIT ME: your Wix blog category ids (Wix dashboard > Blog > Categories, or the Wix Blog API).
const CAT_INDUSTRY = 'YOUR_WIX_CATEGORY_ID_INDUSTRY';   // for example "Blog Posts"
const CAT_PERSONAL = 'YOUR_WIX_CATEGORY_ID_PERSONAL';   // for example "Thoughts" (learning posts and book reviews)
const B = $input.first().json.body;
const A = (JSON.parse($('Get article').first().json.data || '[]'))[0] || {};
const CAT = (A.post_type && A.post_type !== 'industry') ? CAT_PERSONAL : CAT_INDUSTRY;
const args = B.params.arguments;
if (/^YOUR_/.test(CAT)) return [{ json: { body: B, category: null } }];
const needle = 'tagIds: tagIds,\n';
if (args.code.indexOf(needle) < 0) throw new Error('Publish: could not add the Wix category (code layout changed)');
args.code = args.code.replace(needle, needle + '    categoryIds: ["' + CAT + '"],\n');
args.reason = args.reason + ' Category: ' + (CAT === CAT_PERSONAL ? 'personal' : 'industry') + '.';
return [{ json: { body: B, category: CAT } }];
