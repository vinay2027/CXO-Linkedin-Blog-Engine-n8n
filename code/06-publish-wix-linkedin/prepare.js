// Workflow: Blog-Engine · 06 Publish (Wix + LinkedIn)
// Node: Prepare

const inp = $('Inputs').first().json;
const a = (JSON.parse($('Get article').first().json.data || '[]'))[0];
if (!a) throw new Error('Publish: article not found ' + inp.article_id);
const imgs = JSON.parse($('Get final images').first().json.data || '[]');
const cites = JSON.parse($('Get citations').first().json.data || '[]');
const srcs = JSON.parse($('Get sources').first().json.data || '[]');
const problems = [];
if (['approved', 'published'].indexOf(a.status) < 0) problems.push('The article is ' + a.status + ', not approved.');
if (a.wix_post_id) problems.push('This article is already on your website (Wix post ' + a.wix_post_id + '). To avoid a duplicate, nothing more was posted. Finish or redo it by hand.');
const wixImg = imgs.filter(function (i) { return i.variant === 'wix'; })[0] || null;
const liImg = imgs.filter(function (i) { return i.variant === 'linkedin'; })[0] || null;
if (!wixImg || !liImg) problems.push('Final images are missing. Reply to the image email with FINAL and the option number first.');
const pool = {};
cites.forEach(function (c) { const s = c.source_items; if (s) pool[s.id] = { id: s.id, author: String(s.author_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim(), url: s.url, title: s.title, date: s.published_at ? String(s.published_at).slice(0, 10) : '' }; });
function tagIds(md) { const out = []; String(md || '').replace(/\[\[S:([^\]]+)\]\]/g, function (m, id) { id = id.trim(); if (out.indexOf(id) < 0) out.push(id); return m; }); return out; }
const used = tagIds(a.body_md).concat(tagIds(a.linkedin_text)).filter(function (id, i, arr) { return arr.indexOf(id) === i; });
const missing = used.filter(function (id) { return !pool[id]; });
if (missing.length) problems.push('Some citations have no saved source: ' + missing.join(', '));
function render(md, style) {
  md = String(md || '').replace(/\[([^\[\]]+)\]\s*\[\[S:([^\]]+)\]\]/g, function (m, t, id) { const p = pool[id.trim()]; if (!p) return t; return style === 'li' ? t + ' [[S:' + id.trim() + ']]' : '[' + t + '](' + p.url + ')'; });
  let out = String(md || '').replace(/\s*\[\[S:([^\]]+)\]\]/g, function (m, id) { const p = pool[id.trim()]; if (!p) return ''; return style === 'li' ? ' (' + p.author + ': ' + p.url + ')' : ' ([' + p.author + '](' + p.url + '))'; });
  return out.replace(/( \([^()]*\([^()]*\)\)| \([^()]*: [^()\s]+\))(\1)+/g, '$1');
}
let nid = 0;
function id() { nid++; return 'n' + nid + Math.random().toString(36).slice(2, 8); }
function inlineNodes(s) {
  const nodes = []; const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\((https?:[^)\s]+)\)/g; let last = 0, m;
  function txt(t, dec) { if (t) nodes.push({ type: 'TEXT', id: '', textData: { text: t, decorations: dec || [] } }); }
  while ((m = re.exec(s)) !== null) {
    txt(s.slice(last, m.index));
    if (m[1]) txt(m[1], [{ type: 'BOLD', fontWeightValue: 700 }]);
    else if (m[2]) txt(m[2], [{ type: 'ITALIC', italicData: true }]);
    else txt(m[3], [{ type: 'LINK', linkData: { link: { url: m[4], target: 'BLANK', rel: { noreferrer: true } } } }]);
    last = re.lastIndex;
  }
  txt(s.slice(last));
  return nodes;
}
function para(s) { return { type: 'PARAGRAPH', id: id(), nodes: inlineNodes(s), paragraphData: {} }; }
function toRicos(md) {
  const out = []; let list = null;
  String(md).split(/\n/).forEach(function (l) {
    const t = l.trim();
    if (/^[-*] /.test(t)) { if (!list) { list = { type: 'BULLETED_LIST', id: id(), nodes: [], bulletedListData: { indentation: 0 } }; out.push(list); } list.nodes.push({ type: 'LIST_ITEM', id: id(), nodes: [para(t.slice(2))] }); return; }
    list = null;
    if (!t) return;
    const h = t.match(/^(#{1,4}) (.*)$/);
    if (h) out.push({ type: 'HEADING', id: id(), nodes: inlineNodes(h[2]), headingData: { level: Math.min(Math.max(h[1].length, 2), 4) } });
    else out.push(para(t));
  });
  return { nodes: out };
}
const usedSrc = used.map(function (i) { return pool[i]; }).filter(Boolean);
let webMd = render(a.body_md, 'web');
if (usedSrc.length) webMd += '\n\n## Sources\n' + usedSrc.map(function (p) { return '- ' + p.author + ', "' + p.title + '"' + (p.date ? ' (' + p.date + ')' : '') + ': [' + p.url + '](' + p.url + ')'; }).join('\n');
const ricos = toRicos(webMd);
const hashtags = (a.hashtags || []).map(function (h) { return String(h).replace(/^#/, '').replace(/[^A-Za-z0-9_]/g, ''); }).filter(Boolean).slice(0, 10);
// LinkedIn commentary in LinkedIn "little text" format
function esc(s) { return String(s).replace(/([\\|{}@\[\]()<>#*_~])/g, '\\$1'); }
const byName = {};
srcs.forEach(function (s) { if (s.linkedin_urn) byName[String(s.name || '').replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase()] = s; });
let li = esc(render(a.linkedin_text, 'li'));
const mentioned = [];
Object.keys(byName).forEach(function (k) {
  const s = byName[k]; const name = String(s.name).replace(/\s*\([^)]*\)\s*$/, '').trim(); const e = esc(name);
  const re = new RegExp('(^|[^A-Za-z0-9])' + e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z0-9])');
  const mm = re.exec(li); if (!mm) return;
  const at = mm.index + mm[1].length;
  const urn = /^urn:li:/.test(s.linkedin_urn) ? s.linkedin_urn : 'urn:li:person:' + s.linkedin_urn;
  li = li.slice(0, at) + '@[' + e + '](' + urn + ')' + li.slice(at + e.length); mentioned.push(name);
});
const liTail = (hashtags.length ? '\n\n' + hashtags.map(function (h) { return '{hashtag|\\#|' + h + '}'; }).join(' ') : '');
const liPlainLen = render(a.linkedin_text, 'li').length + 80 + hashtags.join(' #').length;
if (liPlainLen > 2950) problems.push('The LinkedIn text is too long for a post (' + liPlainLen + ' characters, limit 3000).');
return [{ json: { ok: problems.length === 0, problems: problems, dry_run: inp.dry_run === 'yes', article: { id: a.id, code: a.approval_code, title: a.title, status: a.status, wix_post_id: a.wix_post_id || '', linkedin_post_urn: a.linkedin_post_urn || '' }, wix_img: wixImg, li_img: liImg, ricos: ricos, hashtags: hashtags, li_body: li, li_tail: liTail, mentioned: mentioned, excerpt: String(a.body_md || '').replace(/\[\[S:[^\]]+\]\]/g, '').replace(/[#*\[\]]/g, '').trim().slice(0, 140) } }];
