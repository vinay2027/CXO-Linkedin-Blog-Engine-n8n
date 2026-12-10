# Code node JavaScript
Every Code node of every workflow, as plain `.js` files, so you can read, diff and review them outside n8n. The workflow JSON files are the source of truth; these are copies.

## Blog-Engine · 01 Error alerts
- [Write the alert](01-error-alerts/write-the-alert.js)

## Blog-Engine · 02 Harvester (daily RSS)
- [Keep last 30 days](02-harvester-daily-rss/keep-last-30-days.js)

## Blog-Engine · 03 Article cycle (every other week)
- [Settings](03-article-cycle/settings.js)
- [Plan web search](03-article-cycle/plan-web-search.js)
- [Collect pages to check](03-article-cycle/collect-pages-to-check.js)
- [Check links and authors](03-article-cycle/check-links-and-authors.js)
- [Ask researcher](03-article-cycle/ask-researcher.js)
- [Read research](03-article-cycle/read-research.js)
- [Ask writer](03-article-cycle/ask-writer.js)
- [Check citations, ask fact-checker](03-article-cycle/check-citations-ask-fact-checker.js)
- [Read fact-check](03-article-cycle/read-fact-check.js)
- [Ask tone editor](03-article-cycle/ask-tone-editor.js)
- [Read tone, ask LinkedIn adapter](03-article-cycle/read-tone-ask-linkedin-adapter.js)
- [Read LinkedIn, ask vision tracker](03-article-cycle/read-linkedin-ask-vision-tracker.js)
- [Assemble draft and email](03-article-cycle/assemble-draft-and-email.js)
- [Prepare rows to save](03-article-cycle/prepare-rows-to-save.js)
- [Pick approval email](03-article-cycle/pick-approval-email.js)
- [Ask writer to fix](03-article-cycle/ask-writer-to-fix.js)
- [Check citations, ask fact-checker 2](03-article-cycle/check-citations-ask-fact-checker-2.js)
- [Read fact-check 2](03-article-cycle/read-fact-check-2.js)
- [Write blocked report](03-article-cycle/write-blocked-report.js)
- [Pick blocked email](03-article-cycle/pick-blocked-email.js)
- [Write no-draft note](03-article-cycle/write-no-draft-note.js)

## Blog-Engine · 04 Email intake and commands
- [Normalize and check sender](04-email-intake-and-commands/normalize-and-check-sender.js)
- [Ask classifier](04-email-intake-and-commands/ask-classifier.js)
- [Decide](04-email-intake-and-commands/decide.js)
- [Write saved reply](04-email-intake-and-commands/write-saved-reply.js)
- [Write status reply](04-email-intake-and-commands/write-status-reply.js)
- [List cited pages](04-email-intake-and-commands/list-cited-pages.js)
- [Ask reviser](04-email-intake-and-commands/ask-reviser.js)
- [Check revision, ask fact-checker](04-email-intake-and-commands/check-revision-ask-fact-checker.js)
- [Read fact-check](04-email-intake-and-commands/read-fact-check.js)
- [Ask LinkedIn adapter](04-email-intake-and-commands/ask-linkedin-adapter.js)
- [Assemble revised draft](04-email-intake-and-commands/assemble-revised-draft.js)
- [Pick revised email](04-email-intake-and-commands/pick-revised-email.js)
- [Write revision blocked reply](04-email-intake-and-commands/write-revision-blocked-reply.js)
- [Write urgent reply](04-email-intake-and-commands/write-urgent-reply.js)
- [Write plain reply](04-email-intake-and-commands/write-plain-reply.js)

## Blog-Engine · 05 Images (options, changes, finals)
- [Inputs](05-images/inputs.js)
- [Plan](05-images/plan.js)
- [Build jobs](05-images/build-jobs.js)
- [Final jobs](05-images/final-jobs.js)
- [Write problem email](05-images/write-problem-email.js)
- [Store image](05-images/store-image.js)
- [Image rows](05-images/image-rows.js)
- [Write image email](05-images/write-image-email.js)

## Blog-Engine · 06 Publish (Wix + LinkedIn)
- [Inputs](06-publish-wix-linkedin/inputs.js)
- [Prepare](06-publish-wix-linkedin/prepare.js)
- [Build Wix post](06-publish-wix-linkedin/build-wix-post.js)
- [Read Wix result](06-publish-wix-linkedin/read-wix-result.js)
- [Write dry-run email](06-publish-wix-linkedin/write-dry-run-email.js)
- [LinkedIn prep](06-publish-wix-linkedin/linkedin-prep.js)
- [Read LinkedIn result](06-publish-wix-linkedin/read-linkedin-result.js)
- [Write published email](06-publish-wix-linkedin/write-published-email.js)
- [Write not-published email](06-publish-wix-linkedin/write-not-published-email.js)

## Blog-Engine · 07 Email inbox (IMAP) to intake
- [Map email fields](07-email-inbox-imap/map-email-fields.js)

## Blog-Engine · 08 Voice line: phone gateway
- [Check caller and plan](08-voice-phone-gateway/check-caller-and-plan.js)
- [Write the answer](08-voice-phone-gateway/write-the-answer.js)

## Blog-Engine · 09 Voice line: call recap email
- [Read call id](09-voice-call-recap/read-call-id.js)
- [Check caller and read transcript](09-voice-call-recap/check-caller-and-read-transcript.js)
- [Build recap request](09-voice-call-recap/build-recap-request.js)
- [One recap per project](09-voice-call-recap/one-recap-per-project.js)
