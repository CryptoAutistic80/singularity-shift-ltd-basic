import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { escapeHtml, markdownHeadings, renderInline, renderMarkdown } from "./lib/markdown.mjs";
import { generateApps } from "./generate-apps.mjs";
import { appUrl, APP_ORIGIN, documentNames } from "./lib/apps.mjs";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const contentDir = resolve(rootDir, "content", "articles");
const outputDir = resolve(rootDir, "articles");
const sitemapPath = resolve(rootDir, "sitemap.xml");
const textSitemapPath = resolve(rootDir, "sitemap.txt");
const robotsPath = resolve(rootDir, "robots.txt");

const categories = {
  planning: { title: "Plan your website", description: "Choose a developer, compare approaches and turn a rough idea into a clear brief." },
  improve: { title: "Improve an existing website", description: "Find the problems behind slow pages, missed enquiries and difficult updates." },
  functionality: { title: "Bookings, shops & web applications", description: "Work out what customers and staff need to do online before choosing a system." },
  "business-types": { title: "Websites for your kind of business", description: "Different businesses need different journeys, from a trade enquiry to an accommodation booking." },
  software: { title: "Software & business processes", description: "Explore custom tools, scope and practical uses of automation." },
  design: { title: "Design ideas & working examples", description: "Explore brand, motion and product experiences through original working concepts, with practical advice for your own website." },
};

const articlePresentation = {
  "ai-agents-cheltenham-businesses": {
    category: "software", order: 43,
    topic: "Applied AI · Systems design",
    label: "AI agents",
    related: ["applied-ai-cheltenham", "when-spreadsheets-hold-you-back"],
    service: "software",
  },
  "applied-ai-cheltenham": {
    category: "software", order: 42,
    topic: "Applied AI · Practical adoption",
    label: "Applied AI",
    related: ["ai-agents-cheltenham-businesses", "when-spreadsheets-hold-you-back"],
    service: "software",
  },
  "web-development-cheltenham": {
    category: "planning", order: 18,
    topic: "Websites · Planning your project",
    label: "Websites",
    related: ["choosing-web-developer-cheltenham", "website-builder-vs-web-developer", "web-app-developer-cheltenham"],
    service: "websites",
  },
  "bespoke-software-cost-cheltenham": {
    category: "software", order: 41,
    topic: "Bespoke software · Scoping",
    label: "Bespoke software",
    related: ["when-spreadsheets-hold-you-back", "web-development-cheltenham"],
    service: "software",
  },
  "when-spreadsheets-hold-you-back": {
    category: "software", order: 40,
    topic: "Operations · Process improvement",
    label: "Operations",
    related: ["bespoke-software-cost-cheltenham", "web-development-cheltenham"],
    service: "software",
  },
};

// Previous public section links now lead to the equivalent advice in the revised guides.
const previousGuideBookmarks = {
  "ai-agents-cheltenham-businesses": {
    opening: ["the-opportunity-is-real-but-most-businesses-are-still-at-the-early-stage"],
    "give-it-one-enquiry-and-a-small-set-of-facts": ["where-ai-agents-can-genuinely-help"],
    "decide-where-the-workflow-should-pause": ["four-things-a-dependable-ai-workflow-needs"],
    "test-it-against-the-way-staff-already-work": ["when-an-ai-agent-is-not-the-right-first-move", "a-sensible-first-ai-project"],
  },
  "applied-ai-cheltenham": {
    "watch-one-task-from-beginning-to-end": ["start-with-the-work-not-the-model"],
    "choose-the-smallest-change-that-fits": ["three-practical-places-to-look", "when-ai-is-the-wrong-first-move"],
    "pick-an-example-that-reveals-the-limits": ["make-trust-part-of-the-design"],
    "compare-the-trial-with-the-simpler-option": ["build-the-surrounding-system", "a-sensible-first-ai-project"],
  },
  "bespoke-software-cost-cheltenham": {
    opening: ["a-practical-scoping-example"],
  },
  "coffee-brand-website-design": {
    "let-people-browse-or-ask-for-a-recommendation": ["give-browsing-and-guided-choice-their-own-roles"],
  },
};

const conceptPresentation = {
  collection: { path: "concepts/", name: "The concept collection", image: "collection-preview.png", alt: "Three working website concepts: DAYBREAK coffee, FIELD / FORM architecture and LUMA lighting", description: "Compare three different website experiences and see the design decisions in action." },
  daybreak: { path: "concepts/daybreak/", name: "DAYBREAK", image: "daybreak-preview.png", alt: "DAYBREAK coffee concept with layered photography, expressive lettering and a flavour finder", description: "Explore layered coffee imagery, a flavour finder and a personal tasting list." },
  "field-form": { path: "concepts/field-form/", name: "FIELD / FORM", image: "field-preview.png", alt: "FIELD / FORM architecture concept during its expanding photographic scroll sequence", description: "Try an architectural scroll story, project briefs and a colour-to-monochrome image study." },
  luma: { path: "concepts/luma/", name: "LUMA / 01", image: "luma-preview.png", alt: "LUMA lighting concept showing the parts of an interactive 3D lamp separated in an exploded view", description: "On desktop, scroll to take the lamp apart. Try its finishes, shade shapes and lighting controls on desktop or mobile." },
};

const projectPresentation = {
  dealership: {
    title: "UK Car & Van Sales",
    image: "assets/studio/dealer.webp?v=26112d9bdc",
    alt: "Silver Volkswagen Tiguan against the Cotswold hills",
    width: 1200, height: 630,
    description: "On this Winchcombe dealer’s site, start at a vehicle listing and count the taps it takes to call about a viewing. Try the same test for the main enquiry on your own site.",
    href: "https://ukcarandvansales.co.uk/",
    link: "Try the dealership website",
  },
  heli: {
    title: "Heli Bevan’s shop",
    image: "assets/studio/heli.jpg",
    alt: "Printed tote bags featuring Heli Bevan’s artwork",
    width: 1200, height: 630,
    description: "We built the storefront for Heli’s artwork. Pick a design, find an item and follow it as far as the checkout. Fourthwall handles payment and fulfilment. Ask prospective developers where their work ends and the shop platform takes over.",
    href: "https://www.helibevan.shop/",
    link: "Explore the storefront",
  },
  plyapp: {
    title: "The Plyapp marketplace",
    image: "assets/plyapp-site-preview.jpg",
    alt: "Plyapp’s homepage showing a landscaping booking example",
    width: 1270, height: 714,
    description: "A website can describe a landscaping service. Taking a booking also means recording a choice and keeping the customer informed. Through Inferenco, we’re part of the Plyapp team and have worked on the interface, API, database and customer emails.",
    href: "https://plyapp.io/",
    link: "Explore Plyapp",
  },
};

const servicePresentation = {
  websites: {
    path: "services/web-design-cheltenham/",
    label: "Website design & development",
  },
  software: {
    path: "services/custom-software-cheltenham/",
    label: "Custom software & integrations",
  },
};

function sitemapUrls(articles, apps) {
  return [
    "https://sshift.xyz/",
    "https://sshift.xyz/services/web-design-cheltenham/",
    "https://sshift.xyz/services/custom-software-cheltenham/",
    "https://sshift.xyz/articles/",
    "https://sshift.xyz/concepts/",
    APP_ORIGIN + "/apps/",
    ...apps.filter(({ updated }) => updated !== null)
      .flatMap(({ slug }) => Object.keys(documentNames).map((document) => appUrl(slug, document))),
    ...articles.map((article) => article.canonicalUrl),
  ];
}

function renderSitemap(urls, articles) {
  const dates = new Map(articles.map((article) => [article.canonicalUrl, article.updated || article.published]));

  return [
    "<?xml version=\"1.0\" encoding=\"UTF-8\"?>",
    "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">",
    ...urls.map((url) => {
      const date = dates.get(url);
      const lastmod = date ? "<lastmod>" + date + "</lastmod>" : "";
      return "  <url><loc>" + url + "</loc>" + lastmod + "</url>";
    }),
    "</urlset>",
    "",
  ].join(String.fromCharCode(10));
}

function renderTextSitemap(urls) {
  return [...urls, ""].join(String.fromCharCode(10));
}

function renderRobots() {
  return [
    "User-agent: *",
    "Allow: /",
    "",
    "Sitemap: https://sshift.xyz/sitemap.xml",
    "",
  ].join(String.fromCharCode(10));
}

function renderContents(article) {
  return '<nav class="article-contents" aria-label="In this guide"><p><strong>In this guide</strong></p><ol>' +
    markdownHeadings(article.body).map(({ title, id }) => '<li><a href="#' + id + '">' + renderInline(title) + '</a></li>').join("") + '</ol></nav>';
}

function parseFrontMatter(source, filename) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);

  if (!match) {
    throw new Error("Missing front matter in " + filename);
  }

  const meta = {};

  for (const line of match[1].split(/\r?\n/)) {
    const entry = line.match(/^([a-zA-Z][\w-]*):\s*"(.*)"\s*$/);

    if (entry) {
      meta[entry[1]] = entry[2];
    }
  }

  for (const key of ["title", "description", "slug", "audience"]) {
    if (!meta[key]) {
      throw new Error("Missing " + key + " in " + filename);
    }
  }

  return {
    meta,
    body: source.slice(match[0].length).trim(),
  };
}

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

function pageHead({ title, searchTitle, description, canonicalUrl, stylesHref, schema, ogType = "article", image = "https://sshift.xyz/assets/studio/guides-share.jpg", imageAlt = "Singularity Shift website and software guides" }) {
  const pageTitle = searchTitle || title + " | Singularity Shift";
  const escapedTitle = escapeHtml(pageTitle);
  const escapedDescription = escapeHtml(description);

  return [
    "<!DOCTYPE html>",
    '<html lang="en-GB">',
    "<head>",
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <meta name="theme-color" content="#edf2e9">',
    '  <meta name="description" content="' + escapedDescription + '">',
    '  <meta property="og:title" content="' + escapedTitle + '">',
    '  <meta property="og:description" content="' + escapedDescription + '">',
    '  <meta property="og:type" content="' + ogType + '">',
    '  <meta property="og:url" content="' + canonicalUrl + '">',
    '  <meta property="og:image" content="' + escapeHtml(image) + '">',
    '  <meta property="og:image:alt" content="' + escapeHtml(imageAlt) + '">',
    '  <meta name="twitter:card" content="summary_large_image">',
    '  <meta name="twitter:title" content="' + escapedTitle + '">',
    '  <meta name="twitter:description" content="' + escapedDescription + '">',
    '  <meta name="twitter:image" content="' + escapeHtml(image) + '">',
    '  <meta name="twitter:image:alt" content="' + escapeHtml(imageAlt) + '">',
    '  <link rel="canonical" href="' + canonicalUrl + '">',
    '  <link rel="icon" type="image/x-icon" href="' + stylesHref + 'assets/favicon.ico">',
    '  <link rel="preconnect" href="https://fonts.googleapis.com">',
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '  <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">',
    '  <link rel="stylesheet" href="' + stylesHref + 'styles.css">',
    '  <link rel="stylesheet" href="' + stylesHref + 'articles.css">',
    "  <title>" + escapedTitle + "</title>",
    '  <script type="application/ld+json">' + safeJson(schema) + "</script>",
    "</head>",
  ].join("\n");
}

function siteHeader({ assetPrefix, rootHref, articlesHref, articleIndex }) {
  const current = articleIndex ? ' aria-current="page"' : "";

  return [
    '<a class="skip-link" href="#main-content">Skip to main content</a>',
    '<header class="site-header article-site-header" data-header>',
    '  <div class="nav-shell">',
    '    <a class="brand" href="' + rootHref + '" aria-label="Singularity Shift Ltd home">',
    '      <img src="' + assetPrefix + 'assets/singularity-shift-mark.png" alt="" width="54" height="54">',
    "      <span>Singularity Shift <small>Ltd</small></span>",
    "    </a>",
    '    <nav class="site-nav" id="site-nav" data-site-nav aria-label="Primary navigation">',
    '      <a href="' + rootHref + '#products">Products</a>',
    '      <a href="' + rootHref + '#work">Selected work</a>',
    '      <a href="' + rootHref + '#services">For local businesses</a>',
    '      <a href="' + articlesHref + '"' + current + ">Guides</a>",
    '      <a href="' + rootHref + '#contact">Contact</a>',
    "    </nav>",
    '    <div class="nav-actions">',
    '      <button class="menu-toggle button button-small button-ghost" type="button" data-menu-toggle aria-controls="site-nav" aria-expanded="false">',
    '        <span data-menu-label>Menu</span>',
    "      </button>",
    "    </div>",
    "  </div>",
    "</header>",
  ].join("\n");
}

function siteFooter({ assetPrefix, rootHref }) {
  return [
    '<footer class="site-footer">',
    '  <div class="shell footer-grid">',
    '    <a class="brand brand-footer" href="' + rootHref + '" aria-label="Singularity Shift Ltd home">',
    '      <img src="' + assetPrefix + 'assets/singularity-shift-mark.png" alt="" width="46" height="46" loading="lazy">',
    "      <span>Singularity Shift <small>Ltd</small></span>",
    "    </a>",
    '    <p>© <span data-year>2026</span> Singularity Shift Ltd · Cheltenham, UK</p>',
    '    <a href="https://inferenco.com" target="_blank" rel="noopener noreferrer">Inferenco partnership</a>',
    "  </div>",
    "</footer>",
  ].join("\n");
}

function cardMarkup(article) {
  const presentation = article.presentation;

  return [
    '<a class="article-card" href="./' + article.slug + '/">',
    '  <span class="article-card__topic">' + escapeHtml(presentation.topic) + "</span>",
    "  <h3>" + escapeHtml(article.title) + "</h3>",
    "  <p>" + escapeHtml(article.description) + "</p>",
    '  <span class="article-card__read">Read guide · ' + article.readMinutes + ' min</span>',
    "</a>",
  ].join("\n");
}

function articleSchema(article) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: article.title,
        description: article.description,
        mainEntityOfPage: article.canonicalUrl,
        articleSection: categories[article.presentation.category].title,
        author: { "@type": "Person", name: "James Walford", url: "https://sshift.xyz/#about" },
        publisher: { "@type": "Organization", name: "Singularity Shift Ltd", url: "https://sshift.xyz/" },
        inLanguage: "en-GB",
        datePublished: article.published,
        dateModified: article.updated,
        ...(article.image ? { image: [article.image] } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://sshift.xyz/" },
          { "@type": "ListItem", position: 2, name: "Guides", item: "https://sshift.xyz/articles/" },
          { "@type": "ListItem", position: 3, name: article.title, item: article.canonicalUrl },
        ],
      },
    ],
  };
}

function renderIndex(articles) {
  const groups = Object.entries(categories).map(([id, category]) => ({
    id, ...category, articles: articles.filter((article) => article.presentation.category === id),
  })).filter((category) => category.articles.length);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Website and software guides for Cheltenham businesses",
    description: "Advice for Cheltenham businesses on website costs, writing a brief, improving enquiries, taking bookings and choosing software for everyday work.",
    url: "https://sshift.xyz/articles/",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem", position: index + 1, name: article.title, url: article.canonicalUrl,
      })),
    },
  };
  return [
    pageHead({
      title: schema.name, description: schema.description,
      canonicalUrl: "https://sshift.xyz/articles/", stylesHref: "../", schema, ogType: "website",
    }),
    '<body class="article-page article-index-page">',
    siteHeader({ assetPrefix: "../", rootHref: "../", articlesHref: "./", articleIndex: true }),
    '<main id="main-content" class="article-main">',
    '<section class="article-index-hero" aria-labelledby="articles-title"><div class="shell article-index-hero__copy">',
    '<div><p class="eyebrow eyebrow-dark">For Cheltenham businesses</p>',
    '<h1 id="articles-title">Website and software guides</h1>',
    '<p class="article-lede">Plan a website, improve one you already have or work out what software your business needs.</p>',
    '<p class="article-project-links">Looking for help with a project? Explore our <a href="../services/web-design-cheltenham/">web design and development in Cheltenham</a> or <a href="../services/custom-software-cheltenham/">custom software services</a>.</p></div>',
    '<nav class="article-start-links" aria-label="Common website questions">',
    '  <a href="./website-cost-cheltenham/">What affects the cost of a website?</a>',
    '  <a href="./website-brief-checklist/">What should I put in a website brief?</a>',
    '  <a href="./website-not-getting-enquiries/">Why is my website getting so few enquiries?</a>',
    '  <a href="./website-booking-system/">How can customers book through my website?</a>',
    '</nav>',
    '</div></section>',
    '<section class="article-index-section" aria-labelledby="reading-title"><div class="shell">',
    '<div class="article-index-heading"><h2 id="reading-title">Browse by topic</h2></div>',
    '<nav class="article-topics" aria-label="Guide topics">' + groups.map((group) => '<a href="#' + group.id + '">' + escapeHtml(group.title) + ' <span>' + group.articles.length + '</span></a>').join("") + '</nav>',
    groups.map((group) => [
      '<section class="article-category" aria-labelledby="' + group.id + '">',
      '<div class="article-category-heading"><h2 id="' + group.id + '">' + escapeHtml(group.title) + '</h2><p>' + escapeHtml(group.description) + '</p></div>',
      '<div class="article-grid">', group.articles.map(cardMarkup).join("\n"), '</div></section>',
    ].join("\n")).join("\n"),
    '</div></section></main>',
    siteFooter({ assetPrefix: "../", rootHref: "../" }),
    '<script type="module" src="../script.js"></script>', '</body>', '</html>', '',
  ].join("\n");
}

function relatedMarkup(article, articles) {
  return article.presentation.related
    .map((slug) => articles.find((candidate) => candidate.slug === slug))
    .map((candidate) => {
      const presentation = candidate.presentation;

      return [
        "<li>",
        '  <a href="../' + candidate.slug + '/">',
        "    <span>" + escapeHtml(presentation.label) + "</span>",
        "    " + escapeHtml(candidate.title),
        "  </a>",
        "</li>",
      ].join("\n");
    })
    .join("\n");
}

function renderProject(project) {
  if (!project) return "";
  return [
    '<figure class="article-concept">',
    '<img src="../../' + project.image + '" alt="' + escapeHtml(project.alt) + '" width="' + project.width + '" height="' + project.height + '" loading="lazy">',
    '<figcaption><p class="article-concept__eyebrow">From our work</p>',
    '<p class="article-concept__title">' + escapeHtml(project.title) + '</p>',
    '<p>' + escapeHtml(project.description) + '</p>',
    '<a href="' + project.href + '">' + escapeHtml(project.link) + ' <span aria-hidden="true">↗</span></a>',
    '</figcaption></figure>',
  ].join("\n");
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

function renderDates(article) {
  const time = (date) => '<time datetime="' + date + '">' + dateFormat.format(new Date(date)) + '</time>';
  const dates = [];
  if (article.published) dates.push("Published " + time(article.published));
  if (article.updated && article.updated !== article.published) dates.push("Updated " + time(article.updated));
  return dates.length ? '<p class="article-detail-intro__audience">' + dates.join(" · ") + '</p>' : "";
}

function renderArticleBody(article) {
  const bookmarks = previousGuideBookmarks[article.slug] ?? {};
  const anchorsAt = (section) => (bookmarks[section] ?? [])
    .map((id) => '<span id="' + id + '" aria-hidden="true"></span>').join("");
  const body = renderMarkdown(article.body)
    .replace("<p>", "<p>" + anchorsAt("opening"))
    .replace(/<h2 id="([^"]+)">/g, (heading, id) => heading + anchorsAt(id))
    .replace('href="../../#contact"', 'href="../../#contact" id="article-cta-title"');
  const concept = conceptPresentation[article.concept];
  const preview = concept ? [
    '<figure class="article-concept" data-concept="' + escapeHtml(article.concept) + '">',
    '<a class="article-concept__image" href="../../' + concept.path + '" aria-label="Explore ' + escapeHtml(concept.name) + ', a working website concept"><img src="../../concepts/assets/' + concept.image + '" alt="' + escapeHtml(concept.alt) + '" width="1425" height="990" loading="lazy"></a>',
    '<figcaption><p class="article-concept__eyebrow">See the idea in action</p>',
    '<p class="article-concept__title">' + escapeHtml(concept.name) + '</p>',
    '<p>' + escapeHtml(concept.description) + '</p>',
    '<p class="article-concept__note">Original concepts for fictional brands, created by Singularity Shift.</p>',
    '<div class="article-concept__links"><a href="../../' + concept.path + '">Explore the working example <span aria-hidden="true">→</span></a></div>',
    '</figcaption></figure>',
  ].join("\n") : "";
  const guideNavigation = [renderContents(article), preview, renderProject(projectPresentation[article.project])].filter(Boolean).join("\n");
  const firstSection = body.indexOf("<h2 ");
  return firstSection === -1 ? body + "\n" + guideNavigation :
    body.slice(0, firstSection) + guideNavigation + "\n" + body.slice(firstSection);
}

function renderArticle(article, articles) {
  const presentation = article.presentation;
  const service = servicePresentation[presentation.service];
  return [
    pageHead({
      title: article.title,
      searchTitle: article.searchTitle,
      description: article.description,
      canonicalUrl: article.canonicalUrl,
      stylesHref: "../../",
      schema: articleSchema(article),
      image: article.image,
      imageAlt: article.imageAlt,
    }),
    '<body class="article-page article-detail-page">',
    siteHeader({
      assetPrefix: "../../",
      rootHref: "../../",
      articlesHref: "../",
      articleIndex: false,
    }),
    '<main id="main-content" class="article-main">',
    '  <section class="article-detail-intro" aria-labelledby="article-title">',
    '    <div class="shell article-detail-intro__copy">',
    '      <a class="article-back-link" href="../#' + presentation.category + '">' + escapeHtml(categories[presentation.category].title) + '</a>',
    '      <p class="eyebrow eyebrow-dark">' + escapeHtml(presentation.topic) + "</p>",
    '      <h1 id="article-title">' + escapeHtml(article.title) + "</h1>",
    '      <p class="article-detail-intro__description">' + escapeHtml(article.description) + "</p>",
    '      <p class="article-detail-intro__audience">By <a href="../../#about" rel="author"><strong>James Walford</strong></a> · Singularity Shift, Cheltenham</p>',
    renderDates(article),
    '      <p class="article-detail-intro__audience">' + article.readMinutes + ' min read · <strong>For:</strong> ' + escapeHtml(article.audience) + '</p>',
    "    </div>",
    "  </section>",
    '  <section class="article-detail-body">',
    '    <div class="shell article-detail-grid">',
    '      <article class="article-prose">',
    renderArticleBody(article),
    "      </article>",
    '      <aside class="article-aside" aria-labelledby="related-guides-title">',
    '        <h2 id="related-guides-title" class="article-aside__title">Related guides</h2>',
    "        <ul>",
    relatedMarkup(article, articles),
    "        </ul>",
    '        <p class="article-aside__service">Related service<br><a href="../../' + service.path + '">' + escapeHtml(service.label) + '</a></p>',
    "      </aside>",
    "    </div>",
    "  </section>",
    "</main>",
    siteFooter({ assetPrefix: "../../", rootHref: "../../" }),
    '  <script type="module" src="../../script.js"></script>',
    "</body>",
    "</html>",
    "",
  ].join("\n");
}

async function loadArticle(filename) {
  const source = await readFile(resolve(contentDir, filename), "utf8");
  const { meta, body } = parseFrontMatter(source, filename);
  const legacy = articlePresentation[meta.slug];
  const presentation = legacy || {
    category: meta.category, topic: meta.topic, label: meta.label, service: meta.service,
    related: (meta.related || "").split(",").map((slug) => slug.trim()).filter(Boolean), order: Number(meta.order),
  };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug) || filename !== meta.slug + ".md") throw new Error("Invalid slug in " + filename);
  if (!categories[presentation.category] || !servicePresentation[presentation.service] || !presentation.topic || !presentation.label || !Number.isFinite(presentation.order)) throw new Error("Invalid presentation metadata in " + filename);
  if (meta.concept && meta.project) throw new Error("Choose a project or a concept in " + filename);
  if (meta.concept && !Object.hasOwn(conceptPresentation, meta.concept)) throw new Error("Unknown concept in " + filename);
  if (meta.project && !Object.hasOwn(projectPresentation, meta.project)) throw new Error("Unknown project in " + filename);
  const concept = conceptPresentation[meta.concept];
  const project = projectPresentation[meta.project];
  const imagePath = concept ? "concepts/assets/" + concept.image : project?.image;
  for (const date of [meta.published, meta.updated].filter(Boolean)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
      throw new Error("Invalid guide date in " + filename);
    }
  }
  if (meta.updated && (!meta.published || meta.updated < meta.published)) throw new Error("Check publication and update dates in " + filename);
  if (markdownHeadings(body).length < 2) throw new Error("Article needs a useful section structure: " + filename);
  return {
    ...meta, body, presentation,
    image: imagePath ? APP_ORIGIN + "/" + imagePath : undefined,
    imageAlt: (concept || project)?.alt,
    readMinutes: Math.max(1, Math.ceil(body.split(/\s+/).length / 220)),
    canonicalUrl: "https://sshift.xyz/articles/" + meta.slug + "/",
  };
}

async function generate() {
  const filenames = (await readdir(contentDir)).filter((name) => name.endsWith(".md") && name !== "README.md");
  const categoryOrder = Object.keys(categories);
  const articles = (await Promise.all(filenames.map(loadArticle))).sort((a, b) =>
    categoryOrder.indexOf(a.presentation.category) - categoryOrder.indexOf(b.presentation.category) ||
    a.presentation.order - b.presentation.order || a.slug.localeCompare(b.slug));
  const slugs = new Set(articles.map((article) => article.slug));
  for (const key of ["slug", "title", "description"]) {
    if (new Set(articles.map((article) => article[key])).size !== articles.length) throw new Error("Duplicate article " + key);
  }
  for (const article of articles) {
    if (article.presentation.related.length < 2 || article.presentation.related.some((slug) => !slugs.has(slug) || slug === article.slug)) throw new Error("Invalid related guides for " + article.slug);
  }

  await mkdir(outputDir, { recursive: true });
  const appPages = await generateApps();
  const urls = sitemapUrls(articles, appPages);
  await writeFile(resolve(outputDir, "index.html"), renderIndex(articles), "utf8");
  await writeFile(sitemapPath, renderSitemap(urls, articles), "utf8");
  await writeFile(textSitemapPath, renderTextSitemap(urls), "utf8");
  await writeFile(robotsPath, renderRobots(), "utf8");

  for (const article of articles) {
    const articleDir = resolve(outputDir, article.slug);
    await mkdir(articleDir, { recursive: true });
    await writeFile(resolve(articleDir, "index.html"), renderArticle(article, articles), "utf8");
  }

  console.log("Generated " + articles.length + " article pages in /articles/.");
}

generate().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
