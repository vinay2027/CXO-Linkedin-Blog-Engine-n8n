// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Plan web search

const M = { flash: 'google/gemini-3.8-flash' };
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
const st = $('Settings').first().json;
const sources = JSON.parse($('Get sources').first().json.data || '[]');
const names = [...new Set(sources.filter(function (s) { return !s.rss_url || /web search/i.test(s.notes || ''); }).map(function (s) { return s.name; }))];
const sys = 'You are a research assistant with web search. Report only pages you actually found in search results. Never guess or build URLs.';
return names.map(function (nm) {
  const user = 'Find articles, blog posts, reports, newsletters, podcast pages or interviews published between ' + st.since.slice(0, 10) + ' and ' + st.today + ' by ' + nm + ' about AI in HR or HR technology. Look at their own site, newsletter, podcast, company blog and news coverage that quotes them.' + (st.topic ? ' Give priority to this topic: ' + st.topic + '.' : '') + ' Up to 3 results. Skip anything older or by someone else. Return JSON only: {"results": [{"author": "' + nm + '", "title": "...", "url": "...", "published": "YYYY-MM-DD or empty"}]}';
  return { json: { person: nm, req: ask(M.flash, sys, user, { plugins: [{ id: 'web', max_results: 8 }] }) } };
});
