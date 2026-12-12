import { readFile, readdir, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { APP_ORIGIN as origin, appUrl, documentNames, loadApps } from "./lib/apps.mjs";

// Check the published static outputs as a connected site, independently of rendering.
const root = fileURLToPath(new URL("../", import.meta.url));
const failures = [];
const assert = (condition, message) => { if (!condition) failures.push(message); };
const decode = (value) => value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const sources = (await readdir(resolve(root, "content/articles"))).filter((file) => file.endsWith(".md") && file !== "README.md");
const files = ["index.html", "articles/index.html", "concepts/index.html"];
const titles = new Set();
const searchTitles = new Set();
const guideDates = new Map();
const descriptions = new Set();
const articleUrls = [];
const guideShareImage = origin + "/assets/studio/guides-share.jpg";
const sizes = [];
for (const sourceFile of sources) {
  const text = await readFile(resolve(root, "content/articles", sourceFile), "utf8");
  const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert(front, `${sourceFile}: missing front matter`);
  if (!front) continue;
  const meta = Object.fromEntries([...front[1].matchAll(/^([\w-]+):\s*"(.*)"\s*$/gm)].map((match) => [match[1], match[2]]));
  const body = text.slice(front[0].length);
  const wordCount = body.trim().split(/\s+/).length;
  sizes.push({ slug: meta.slug, words: wordCount });
  assert(wordCount >= 450, `${sourceFile}: too little material for a substantive guide (${wordCount} words)`);
  assert(!titles.has(meta.title), `${sourceFile}: duplicate title`);
  assert(!descriptions.has(meta.description), `${sourceFile}: duplicate description`);
  assert(meta.description?.length >= 80 && meta.description.length <= 200, `${sourceFile}: description outside useful bounds`);
  assert((body.match(/^## /gm) || []).length >= 3, `${sourceFile}: missing useful sections`);
  assert(!/^\s*\|.*\|\s*$/m.test(body), `${sourceFile}: unsupported Markdown table`);
  assert(!/^(?: {2,}|\t)[*-] /m.test(body), `${sourceFile}: unsupported nested Markdown list`);
  titles.add(meta.title); descriptions.add(meta.description);
  const file = `articles/${meta.slug}/index.html`;
  files.push(file);
  const canonical = `${origin}/articles/${meta.slug}/`;
  articleUrls.push(canonical);
  let html;
  try { html = await readFile(resolve(root, file), "utf8"); }
  catch { failures.push(`${sourceFile}: no generated page`); continue; }
  assert(html.includes(`<link rel="canonical" href="${canonical}">`), `${file}: canonical mismatch`);
  assert(decode(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] || "") === meta.title, `${file}: headline does not match source`);
  const searchTitle = decode(html.match(/<title>([^<]+)<\/title>/)?.[1] || "");
  assert(searchTitle === (meta.searchTitle || meta.title + " | Singularity Shift"), `${file}: search title does not match source`);
  assert(!searchTitles.has(searchTitle), `${file}: duplicate search title`);
  searchTitles.add(searchTitle);
  for (const tag of ['property="og:title"', 'name="twitter:title"']) {
    const title = html.match(new RegExp('<meta ' + tag + ' content="([^"]+)"'))?.[1];
    assert(title && decode(title) === searchTitle, `${file}: inconsistent ${tag}`);
  }
  assert((html.match(/<h1\b/g) || []).length === 1, `${file}: expected one H1`);
  assert(!/\[[^\]]+\]\((?:https?:|\.\.?\/|\/|#)/.test(html), `${file}: unrendered Markdown link`);
  assert(html.includes('aria-label="In this guide"'), `${file}: missing contents navigation`);
  assert(html.includes('rel="author"'), `${file}: missing author link`);
  const service = meta.service === "software" || ["applied-ai-cheltenham", "ai-agents-cheltenham-businesses", "bespoke-software-cost-cheltenham", "when-spreadsheets-hold-you-back"].includes(meta.slug) ? "custom-software-cheltenham" : "web-design-cheltenham";
  assert(html.includes(`href="../../services/${service}/"`), `${file}: missing appropriate service route`);
  const sourceEnquiries = body.match(/\[[^\]]+\]\(\.\.\/\.\.\/#contact\)/g) || [];
  const renderedEnquiries = html.match(/href="\.\.\/\.\.\/#contact"/g) || [];
  assert(sourceEnquiries.length === 1, `${sourceFile}: expected one enquiry link written for this guide`);
  assert(renderedEnquiries.length === 2, `${file}: expected one guide enquiry and one global contact link`);
  assert(html.includes('href="../../#products"'), `${file}: missing product navigation`);
  const socialImage = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  const socialAlt = html.match(/<meta property="og:image:alt" content="([^"]+)"/)?.[1];
  assert(socialImage && html.includes('name="twitter:image" content="' + socialImage + '"'), `${file}: inconsistent share images`);
  assert(socialAlt && html.includes('name="twitter:image:alt" content="' + socialAlt + '"'), `${file}: missing share image description`);
  if (meta.concept) {
    const routes = { collection: "concepts/", daybreak: "concepts/daybreak/", "field-form": "concepts/field-form/", luma: "concepts/luma/" };
    assert(Object.hasOwn(routes, meta.concept), `${sourceFile}: unknown concept`);
    assert(html.includes(`data-concept="${meta.concept}"`), `${file}: missing working example preview`);
    assert(html.includes(`href="../../${routes[meta.concept]}"`), `${file}: missing matching demo link`);
    assert(socialImage?.startsWith(origin + "/concepts/assets/"), `${file}: missing concept social image`);
  } else if (meta.project) {
    assert(socialImage?.startsWith(origin + "/assets/") && socialImage !== guideShareImage, `${file}: missing project photo`);
  } else {
    assert(socialImage === guideShareImage, `${file}: expected guide share image`);
  }

  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((match) => {
    try { const value = JSON.parse(match[1]); return value["@graph"] || [value]; }
    catch { failures.push(`${file}: invalid structured data`); return []; }
  });
  const article = schemas.find((item) => item["@type"] === "Article");
  assert(article?.mainEntityOfPage === canonical && article?.headline === meta.title, `${file}: article schema mismatch`);
  assert(article?.datePublished === meta.published && article?.dateModified === meta.updated, `${file}: article schema dates differ from source`);
  for (const date of [meta.published, meta.updated].filter(Boolean)) {
    assert(html.includes(`<time datetime="${date}">`), `${file}: missing visible date ${date}`);
  }
  if (meta.updated || meta.published) guideDates.set(canonical, meta.updated || meta.published);
  if (meta.concept || meta.project) {
    assert(article?.image?.[0] === socialImage && html.includes(`src="../../${socialImage?.slice(origin.length + 1)}"`),
      `${file}: article image must match the visible example and share image`);
  } else {
    assert(!article?.image, `${file}: generic share image is not an article illustration`);
  }
  assert(schemas.some((item) => item["@type"] === "BreadcrumbList" && item.itemListElement?.length === 3), `${file}: missing breadcrumb schema`);
  try { await stat(resolve(root, "dist", file)); }
  catch { failures.push(`${file}: not included in production build; run npm run build`); }
}
for (const entry of await readdir(resolve(root, "services"), { withFileTypes: true })) {
  if (entry.isDirectory()) files.push(`services/${entry.name}/index.html`);
}
for (const entry of await readdir(resolve(root, "concepts"), { withFileTypes: true })) {
  if (entry.isDirectory() && entry.name !== "assets") {
    const file = `concepts/${entry.name}/index.html`;
    try { await stat(resolve(root, file)); files.push(file); } catch { continue; }
    try { await stat(resolve(root, "dist", file)); } catch { failures.push(`${file}: missing from production build`); }
  }
}

const appIndex = "apps/index.html";
const appUrls = [`${origin}/apps/`];
const draftPages = new Set();
const apps = await loadApps();
const appDirectory = await readFile(resolve(root, appIndex), "utf8");
files.push(appIndex);
assert(appDirectory.includes(`<link rel="canonical" href="${appUrls[0]}">`), `${appIndex}: canonical mismatch`);
assert((await stat(resolve(root, "dist", appIndex))).isFile(), `${appIndex}: missing from production build`);

for (const { slug, updated, supportEmail } of apps) {
  for (const [document, label] of Object.entries(documentNames)) {
    const file = `apps/${slug}/${document}/index.html`;
    const other = document === "privacy" ? "terms" : "privacy";
    const canonical = appUrl(slug, document);
    files.push(file);
    if (updated === null) draftPages.add(file);
    else appUrls.push(canonical);
    assert(appDirectory.includes(`href="./${slug}/${document}/"`), `${appIndex}: missing link to ${file}`);
    const html = await readFile(resolve(root, file), "utf8");
    assert(html.includes(`<link rel="canonical" href="${canonical}">`), `${file}: canonical mismatch`);
    assert(html.includes(`<h1>${label}</h1>`) && (html.match(/<h1\b/g) || []).length === 1, `${file}: expected one matching H1`);
    assert(html.includes(`href="../${other}/"`), `${file}: missing link to ${other}`);
    assert(html.includes(`href="mailto:${supportEmail}"`), `${file}: missing support link`);
    assert(html.includes('aria-label="On this page"'), `${file}: missing section navigation`);
    assert(updated === null ? html.includes("Draft for review.") && !html.includes("<time ") :
      html.includes(`<time datetime="${updated}">`), `${file}: incorrect date or draft status`);
    try { await stat(resolve(root, "dist", file)); }
    catch { failures.push(`${file}: missing from production build`); }
  }
}
const appDirectories = (await readdir(resolve(root, "apps"), { withFileTypes: true }))
  .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
assert(appDirectories.join("\n") === apps.map(({ slug }) => slug).join("\n"), "Generated app inventory contains stale or missing pages");

const webpFiles = new Set();
const pageCache = new Map();
const getPage = async (file) => {
  if (!pageCache.has(file)) pageCache.set(file, await readFile(resolve(root, file), "utf8"));
  return pageCache.get(file);
};
async function checkInternalLinks(file, directory = "") {
  const page = directory + file;
  const html = await getPage(page);
  let checked = 0;
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const href = decode(match[1]);
    const url = new URL(href, `${origin}/${file}`);
    if (url.origin !== origin) continue;
    checked++;
    const path = decodeURIComponent(url.pathname).slice(1);
    let target = directory + path;
    try {
      if ((await stat(resolve(root, target))).isDirectory()) {
        target += (target.endsWith("/") || !target ? "" : "/") + "index.html";
        assert((await stat(resolve(root, target))).isFile(), `${page}: missing directory index ${href}`);
      }
      if (target.endsWith(".webp")) webpFiles.add(target);
      if (url.hash) {
        const targetHtml = await getPage(target);
        const anchor = decodeURIComponent(url.hash.slice(1));
        assert([...targetHtml.matchAll(/\bid="([^"]+)"/g)].some((item) => item[1] === anchor), `${page}: broken anchor ${href}`);
      }
    } catch { failures.push(`${page}: broken internal link ${href}`); }
  }
  return checked;
}

const socialImages = new Set();
let checkedLinks = 0;
let builtLinks = 0;
for (const file of files) {
  let html;
  try { html = await getPage(file); } catch { continue; }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert(new Set(ids).size === ids.length, `${file}: duplicate anchor IDs`);
  const isFictionalDemo = file.startsWith("concepts/") && file !== "concepts/index.html";
  const isNoindex = /<meta\s+[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html);
  assert(isNoindex === (isFictionalDemo || draftPages.has(file)), `${file}: incorrect indexing directive`);
  for (const match of html.matchAll(/<meta\s+(?:property|name)="(?:og|twitter):image"\s+content="([^"]+)"/g)) {
    const image = new URL(decode(match[1]), origin);
    if (image.origin === origin) socialImages.add(decodeURIComponent(image.pathname));
  }
  checkedLinks += await checkInternalLinks(file);
  builtLinks += await checkInternalLinks(file, "dist/");
}
// An existing file can still contain an unfinished RIFF header or a truncated chunk.
for (const file of webpFiles) {
  const data = await readFile(resolve(root, file));
  const validHeader = data.length >= 20 && data.toString("ascii", 0, 4) === "RIFF" &&
    data.toString("ascii", 8, 12) === "WEBP" && data.readUInt32LE(4) === data.length - 8;
  let offset = 12;
  while (offset + 8 <= data.length) {
    const size = data.readUInt32LE(offset + 4);
    offset += 8 + size + (size % 2);
  }
  assert(validHeader && offset === data.length, file + ": invalid WebP container or chunk length");
}
for (const image of socialImages) {
  try {
    const source = await readFile(resolve(root, "." + image));
    const built = await readFile(resolve(root, "dist", "." + image));
    assert(built.equals(source), `Sharing image differs in the production build: ${image}`);
  } catch { failures.push(`Sharing image missing at its public path: ${image}`); }
}
const index = await getPage("articles/index.html");
assert(index.includes('href="../#products"'), "Guide hub is missing its product navigation");
assert(index.includes('property="og:image" content="' + guideShareImage + '"'), "Guide hub is missing its guide share image");
const sitemap = await readFile(resolve(root, "sitemap.xml"), "utf8");
for (const [url, date] of guideDates) {
  assert(sitemap.includes(`<loc>${url}</loc><lastmod>${date}</lastmod>`), `${url}: sitemap date differs from guide`);
}
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decode(match[1]));
assert(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'), "Sitemap namespace invalid");
assert(new Set(sitemapUrls).size === sitemapUrls.length, "Duplicate sitemap entries");
const expectedUrls = [origin + "/", origin + "/articles/", origin + "/concepts/", ...files.filter((file) => file.startsWith("services/")).map((file) => origin + "/" + file.replace(/index.html$/, "")), ...articleUrls, ...appUrls];
assert(expectedUrls.length === sitemapUrls.length && expectedUrls.every((url) => sitemapUrls.includes(url)), "Sitemap does not match the page inventory");
const textSitemap = await readFile(resolve(root, "sitemap.txt"), "utf8");
assert(textSitemap === sitemapUrls.join("\n") + "\n", "Text sitemap must match the XML URL inventory, with one URL per line and a final newline");
for (const url of articleUrls) {
  const slug = url.split("/").filter(Boolean).at(-1);
  assert(index.includes(`href="./${slug}/"`), `${slug}: missing crawlable guide-index link`);
}
assert(index.includes('"@type":"ItemList"'), "Guide hub is missing its article listing schema");
const articleDirectories = (await readdir(resolve(root, "articles"), { withFileTypes: true })).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
assert(articleDirectories.length === sources.length && articleDirectories.every((slug) => sources.includes(slug + ".md")), "Generated article inventory contains stale or missing pages");
if (failures.length) {
  console.error(failures.join("\n")); process.exitCode = 1;
} else {
  console.log(`Validated ${sources.length} articles, ${files.length} HTML pages, ${sitemapUrls.length} sitemap URLs and ${checkedLinks} internal links/anchors (${builtLinks} in the production output).`);
  console.log(`Article words: ${sizes.reduce((total, item) => total + item.words, 0)} total; ${Math.min(...sizes.map((item) => item.words))}–${Math.max(...sizes.map((item) => item.words))} per guide.`);
}
