// Workflow: Blog-Engine · 06 Publish (Wix + LinkedIn)
// Node: Build Wix post

const P = $('Prepare').first().json;
// EDIT ME: your Wix site id and the blog author's member id (see docs/08-publishing.md).
const SITE = 'YOUR_WIX_SITE_ID';
const AUTHOR = 'YOUR_WIX_MEMBER_ID';
const data = { imageUrl: P.wix_img.public_url, imageName: P.article.code + '-cover.' + (P.wix_img.public_url.split('.').pop() || 'jpg'), title: P.article.title, memberId: AUTHOR, richContent: P.ricos, tags: P.hashtags, excerpt: P.excerpt, publish: !P.dry_run, alt: P.wix_img.alt_text || P.article.title };
const code = 'async () => {\n' +
'  const data = ' + JSON.stringify(data) + ';\n' +
'  const importBody = {\n    url: data.imageUrl,\n    mediaType: "IMAGE",\n    displayName: data.imageName\n  };\n' +
'  const imp = await wix.request({ method: "POST", url: "https://www.wixapis.com/site-media/v1/files/import", body: importBody });\n' +
'  const fileId = imp && imp.file && imp.file.id;\n' +
'  if (!fileId) { return { error: "image import failed", detail: imp }; }\n' +
'  let w = 0, h = 0;\n  for (let i = 0; i < 6 && !w; i++) {\n    try {\n      const f = await wix.request({ method: "GET", url: "https://www.wixapis.com/site-media/v1/files/" + encodeURIComponent(fileId) });\n      const im = f && f.file && f.file.media && f.file.media.image && f.file.media.image.image;\n      if (im && im.width) { w = im.width; h = im.height; }\n    } catch (e) { }\n    if (!w) { await new Promise((r) => setTimeout(r, 1500)); }\n  }\n  const coverImage = { id: fileId, altText: data.alt };\n  if (w) { coverImage.width = w; coverImage.height = h; }\n' +
'  const tagIds = [];\n' +
'  for (const label of data.tags) {\n    try {\n      const t = await wix.request({ method: "POST", url: "https://www.wixapis.com/blog/v3/tags", body: { label: label } });\n      if (t && t.tag && t.tag.id) { tagIds.push(t.tag.id); }\n    } catch (e) { }\n  }\n' +
'  const draftPost = {\n    title: data.title,\n    memberId: data.memberId,\n    excerpt: data.excerpt,\n    richContent: data.richContent,\n    tagIds: tagIds,\n    media: {\n      wixMedia: { image: coverImage },\n      displayed: true,\n      custom: true\n    }\n  };\n' +
'  const res = await wix.request({ method: "POST", url: "https://www.wixapis.com/blog/v3/draft-posts?fieldsets=URL", body: { draftPost: draftPost, publish: data.publish } });\n' +
'  const d = (res && res.draftPost) || {};\n' +
'  let url = d.url ? ((d.url.base || "") + (d.url.path || "")) : "";\n' +
'  if (data.publish && d.id) {\n    try {\n      const p = await wix.request({ method: "GET", url: "https://www.wixapis.com/blog/v3/posts/" + d.id + "?fieldsets=URL" });\n      if (p && p.post && p.post.url) { url = (p.post.url.base || "") + (p.post.url.path || ""); }\n    } catch (e) { }\n  }\n' +
'  return { postId: d.id || null, url: url, fileId: fileId, tagIds: tagIds, published: data.publish, status: d.status || null };\n' +
'}';
const body = { jsonrpc: '2.0', id: 10, method: 'tools/call', params: { name: 'ExecuteWixAPI', arguments: { siteId: SITE, hasMutations: true, reason: 'The author approved article #' + P.article.code + ' by email; publish it with its cover image to the site blog.', sourceDocUrls: ['https://dev.wix.com/docs/api-reference/business-solutions/blog/skills/how-to-create-blog-posts.md', 'https://dev.wix.com/docs/api-reference/assets/media/media-manager/files/import-file.md', 'https://dev.wix.com/docs/api-reference/business-solutions/blog/draft-posts/create-draft-post.md', 'https://dev.wix.com/docs/api-reference/business-solutions/blog/tags/create-tag.md'], code: code } } };
return [{ json: { body: body } }];
