// Workflow: Blog-Engine · 06 Publish (Wix + LinkedIn)
// Node: Read Wix result

const raw = String($input.first().json.data || '');
const line = raw.split('\n').filter(function (l) { return l.indexOf('data: ') === 0; }).pop() || '';
let msg = null; try { msg = JSON.parse(line.slice(6)); } catch (e) { throw new Error('Wix gave an unreadable answer: ' + raw.slice(0, 500)); }
if (msg.error) throw new Error('Wix MCP error: ' + JSON.stringify(msg.error).slice(0, 500));
const txt = ((msg.result && msg.result.content) || []).map(function (c) { return c.text || ''; }).join('\n');
let r = null; try { r = JSON.parse(txt); } catch (e) { const s = txt.indexOf('{'), e2 = txt.lastIndexOf('}'); try { r = JSON.parse(txt.slice(s, e2 + 1)); } catch (x) { r = null; } }
if (msg.result && msg.result.isError) throw new Error('Wix tool error: ' + txt.slice(0, 800));
if (!r || !r.postId) throw new Error('Wix did not create the post: ' + txt.slice(0, 800));
return [{ json: r }];
