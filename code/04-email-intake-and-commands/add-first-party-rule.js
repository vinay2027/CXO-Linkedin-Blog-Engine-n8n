// Workflow: Blog-Engine · 04 Email intake and commands
// Node: Add first-party rule

// the author's own earlier articles are first-party (2026-12-21: a revision of #AB12CD was blocked for citing their own Dec 9 article).
const j = JSON.parse(JSON.stringify($input.first().json));
if (j.req && j.req.messages && j.req.messages[0]) j.req.messages[0].content += ' Statements about the author\'s own earlier articles or posts (their title, date, and what they wrote or predicted in them) are also first-party: treat them as supported and never list them as problems.';
return [{ json: j }];
