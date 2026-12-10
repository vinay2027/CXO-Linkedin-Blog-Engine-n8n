// Workflow: Blog-Engine · 05 Images (options, changes, finals)
// Node: Inputs

const j = $input.first().json || {};
const s = (j.headers && j.body && typeof j.body === 'object') ? j.body : j;
if (!s.article_id) throw new Error('Images: no article_id given');
return [{ json: { mode: String(s.mode || 'start'), article_id: String(s.article_id), pick: s.pick == null ? '' : String(s.pick), notes: String(s.notes || '') } }];
