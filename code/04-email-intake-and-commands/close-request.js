// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Close request

const D = $('Decide').first().json;
let id = null; try { id = $('Save request').first().json.id; } catch (e) { id = null; }
const W = ['Write saved reply', 'Write status reply', 'Pick revised email', 'Write revision blocked reply', 'Write urgent reply', 'Write plain reply', 'Write memory reply'];
let html = '';
W.forEach(function (w) { try { if (!html && $(w).isExecuted) html = String($(w).first().json.html || ''); } catch (e) {} });
const text = html.replace(/<(br|\/p|\/li|\/h3)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[ \t]+/g, ' ').replace(/\n\s+/g, '\n').trim().slice(0, 3000);
let state = D.state || 'done';
let note = '';
try { if ($('Pick revised email').isExecuted) { state = 'draft_sent'; note = 'Revised draft emailed.'; } } catch (e) {}
try { if ($('Write revision blocked reply').isExecuted) { state = 'failed'; note = 'Revision blocked by fact-check.'; } } catch (e) {}
const body = { state: state, reply_text: text, updated_at: new Date().toISOString() }; if (note) body.note = note;
return [{ json: { id: id || 0, body: body } }];
