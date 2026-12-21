// Workflow: Blog-Engine · 10 Personal posts (learning + book review)
// Node: Pick blocked email

const j = $('Write blocked report').first().json;
return [{ json: { subject: ($('Settings').first().json.test ? '[TEST] ' : '') + j.subject, html: j.html } }];