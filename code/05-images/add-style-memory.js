// Workflow: Blog-Engine · 05 Images (options, changes, finals)
// Node: Add style memory

const P = $input.first().json;
if (P.kind !== 'llm' || !P.req) return [{ json: P }];
function rows(n) { try { const x = JSON.parse($(n).first().json.data || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } }
const MEMS = rows('Get image style').map(function (x) { return '- ' + x.body; });
const RECENT = rows('Get recent finals').map(function (x) { return String(x.concept || '').trim().slice(0, 200); }).filter(function (x) { return x; }).map(function (x) { return '- ' + x; });
const PT = (P.article && P.article.post_type) || 'industry';
const LOOK = PT === 'learning' ? '\n\nTHIS POST is a personal learning and gratitude post by the author, not an industry analysis. Look: warm, human, reflective and hopeful, natural light, a sense of a journey or of an idea being passed on. Anonymous figures only: never show or suggest the real person they thank, no recognisable faces.' : (PT === 'book_review' ? '\n\nTHIS POST is a book review. Look: one clear visual metaphor for the book\'s core lesson, calm and premium. Never show the real book cover, its cover design, title lettering or publisher, and no likeness of the author.' : '');
const MEM = (MEMS.length ? '\n\nSTANDING IMAGE STYLE RULES (always follow):\n' + MEMS.join('\n') : '') + (RECENT.length ? '\n\nRECENT FINAL IMAGES THE AUTHOR CHOSE (keep a consistent brand feel across posts, but do not repeat these concepts):\n' + RECENT.join('\n') : '');
P.req.messages[0].content = P.req.messages[0].content + LOOK + MEM;
return [{ json: P }];
