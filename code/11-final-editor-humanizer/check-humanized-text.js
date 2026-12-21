// Workflow: Blog-Engine · 11 Final editor (humanizer + compelling check)
// Node: Check humanized text

// Final-editor guard: keep the edited text only if no tag was added or lost, no quote was altered and no new number appeared. Never blocks a draft.
const src = $('Build humanizer request').first().json.input;
const r = $input.first().json || {};
function answer(x) { const c = x && x.choices && x.choices[0] && x.choices[0].message; return c ? String(c.content || '') : ''; }
function parseJ(t) { t = String(t || '').trim().replace(/^\s*\x60{3}(?:json)?/i, '').replace(/\x60{3}\s*$/, ''); const s = t.indexOf('{'), e = t.lastIndexOf('}'); if (s < 0 || e < 0) return null; try { return JSON.parse(t.slice(s, e + 1)); } catch (err) { return null; } }
function straight(t) { return String(t || '').replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"').replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'"); }
function dashes(t) { return String(t || '').replace(/\s*[\u2014\u2015]\s*/g, ', ').replace(/(\S)\s+\u2013\s+(\S)/g, '$1, $2'); }
function tags(t) { const m = String(t || '').match(/\[\[[SP]:[^\]]+\]\]/g) || []; return [...new Set(m.map(function (x) { return x.replace(/\s+/g, ''); }))].sort().join('|'); }
function quotes(t) { const out = []; straight(t).replace(/"([^"\n]{12,}?)"/g, function (m, q) { out.push(q.trim()); return m; }); return out; }
function numList(t) { const m = straight(t).replace(/\[\[[SP]:[^\]]+\]\]/g, '').match(/\d[\d,.]*\d|\d/g) || []; return [...new Set(m.map(function (x) { return x.replace(/[,.]$/, ''); }))]; }
function newNums(a, b) { const A = numList(a); return numList(b).filter(function (x) { return A.indexOf(x) < 0; }); }
function words(t) { return String(t || '').split(/\s+/).filter(Boolean).length; }
function check(a, b, kind) {
  if (!String(a || '').trim()) return { ok: false, why: 'empty input', text: a };
  if (!String(b || '').trim()) return { ok: false, why: 'no edited ' + kind, text: a };
  const nb = dashes(straight(b)).trim();
  if (tags(a) !== tags(nb)) return { ok: false, why: kind + ': source tags changed', text: a };
  const na = straight(a); const bad = quotes(nb).filter(function (q) { return na.indexOf(q) < 0; });
  if (bad.length) return { ok: false, why: kind + ': a quote changed (' + bad[0].slice(0, 60) + ')', text: a };
  const nn = newNums(a, nb); if (nn.length) return { ok: false, why: kind + ': new number ' + nn[0], text: a };
  const ra = words(nb) / Math.max(1, words(a));
  if (ra < 0.7 || ra > 1.3) return { ok: false, why: kind + ': length changed too much (' + Math.round(ra * 100) + '%)', text: a };
  return { ok: true, why: '', text: nb };
}
const d = parseJ(answer(r));
const u = r.usage || {};
const run = { agent: 'humanizer', model: r.model || 'anthropic/claude-opus-5.5', tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost_usd: Number(u.cost || 0) };
if (!d) {
  const why = r.error ? ('model error: ' + String(r.error.message || JSON.stringify(r.error)).slice(0, 200)) : 'no usable answer';
  return [{ json: { title: src.title, body_md: src.body_md, linkedin_text: src.linkedin_text, body_ok: false, li_ok: false, changes: [], compelling: null, note: 'Humanizer and compelling check skipped (' + why + '); the draft is unchanged.', run: run } }];
}
const b = check(src.body_md, d.body_md, 'article');
const l = check(src.linkedin_text, d.linkedin_text, 'LinkedIn');
let t = src.title;
if (b.ok && String(d.title || '').trim()) { const nt = dashes(straight(d.title)).trim(); if (tags(nt) === tags(src.title) && !newNums(src.title + ' ' + src.body_md, nt).length) t = nt; }
const parts = [];
if (b.ok) parts.push('article'); if (l.ok) parts.push('LinkedIn post');
const skipped = [b, l].filter(function (x) { return !x.ok && x.why !== 'empty input'; }).map(function (x) { return x.why; });
const cp = (d.compelling && typeof d.compelling === 'object') ? d.compelling : null;
const cpNote = cp ? ' Compelling check: ' + (Number(cp.score) || '?') + '/10' + (Array.isArray(cp.fixed) && cp.fixed.length ? '; fixed: ' + cp.fixed.slice(0, 4).map(String).join('; ') : '') + (Array.isArray(cp.missing) && cp.missing.length ? '; still missing: ' + cp.missing.slice(0, 3).map(String).join('; ') : '') + '.' : '';
const note = (parts.length ? 'Humanizer and compelling check applied to the ' + parts.join(' and ') + '.' : 'Humanizer made no change.') + (skipped.length ? ' Kept the original where: ' + skipped.join('; ') + '.' : '') + ((b.ok || l.ok) ? cpNote : '');
return [{ json: { title: t, body_md: b.text, linkedin_text: l.text, body_ok: b.ok, li_ok: l.ok, changes: Array.isArray(d.changes) ? d.changes.map(String).slice(0, 12) : [], compelling: cp, note: note, run: run } }];
