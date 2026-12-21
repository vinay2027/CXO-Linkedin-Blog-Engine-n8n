// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Plan web search

const S = $('Settings').first().json;
function ask(model, system, user, extra) { return Object.assign({ model: model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], usage: { include: true } }, extra || {}); }
const sys = 'You are a research assistant with web search. Report only pages you actually found in search results. Never guess or build URLs. Return JSON only.';
const note = S.input.replace(/\s+/g, ' ').slice(0, 900);
const OUT = ' Return JSON only: {"results": [{"author": "the person who wrote or spoke the piece (or whose official page it is)", "title": "...", "url": "...", "published": "YYYY-MM-DD or empty"}]}';
const out = [];
if (S.post_type === 'learning') {
  out.push({ kind: 'person', user: 'Find public pages about ' + S.person + ': their official biography or profile page, interviews with them, talks they gave, or books and articles written by them. Use this note from someone who learned from them only to identify the right person: "' + note.slice(0, 500) + '". If you cannot confidently identify a public person with this name in this context, return {"results": []}. Up to 4 results.' + OUT });
  out.push({ kind: 'voice', user: 'Find articles, talks, interviews or book pages by well-known leaders, CEOs, researchers or leadership and HR thinkers (not ' + S.person + ') who shared an idea similar to this personal learning: "' + note + '". Prefer reputable pages (Harvard Business Review, Forbes, MIT Sloan, McKinsey, TED, official author or company sites, published interviews). Each result must be written or spoken by one named person. At most one result per person. Any date. Up to 6 results.' + OUT });
} else {
  out.push({ kind: 'book', user: 'Find official pages for the book "' + S.book + '"' + (S.author ? ' by ' + S.author : '') + ': the publisher\'s book page, the author\'s official website page for this book, and a library or catalogue listing such as Open Library or Google Books. Up to 4 results. In "author" put the book\'s author.' + OUT });
  out.push({ kind: 'book', user: 'Find the official website or an official biography page of ' + (S.author || 'the author of the book "' + S.book + '"') + ', the author of "' + S.book + '". Up to 2 results. In "author" put the book\'s author.' + OUT });
}
return out.map(function (q) { return { json: { kind: q.kind, req: ask('google/gemini-3.8-flash', sys, q.user, { plugins: [{ id: 'web', max_results: 8 }] }) } }; });
