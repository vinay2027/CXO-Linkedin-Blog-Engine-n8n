// Workflow: Blog-Engine · 03 Article cycle (every other week)
// Node: Pick blocked email

const j = $('Write blocked report').first().json; return [{ json: { subject: j.subject, html: j.html } }];
