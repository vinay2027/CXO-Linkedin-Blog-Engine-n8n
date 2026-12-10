// Workflow: Blog-Engine · 06 Publish (Wix + LinkedIn)
// Node: Inputs

const j = $input.first().json || {};
const s = (j.headers && j.body && typeof j.body === 'object') ? j.body : j;
if (!s.article_id) throw new Error('Publish: no article_id given');
return [{ json: { article_id: String(s.article_id), dry_run: String(s.dry_run || 'no') } }];
