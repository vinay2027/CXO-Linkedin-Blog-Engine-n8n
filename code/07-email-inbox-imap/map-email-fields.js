// Workflow: Blog-Engine · 07 Email inbox (IMAP) to intake
// Node: Map email fields

// Maps an IMAP email to the 3 fields the intake workflow expects.
// The intake itself checks the sender address and the [Blog-Engine] subject tag.
const j = $input.first().json || {};
return [{ json: { from: String(j.from || ''), subject: String(j.subject || ''), body: String(j.textPlain || j.text || j.textHtml || j.html || '') } }];
