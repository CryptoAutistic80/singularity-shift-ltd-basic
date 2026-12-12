import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const rootDir = fileURLToPath(new URL(".", import.meta.url));
const articlesDir = resolve(rootDir, "articles");
const input = {
  home: resolve(rootDir, "index.html"),
};

if (existsSync(articlesDir)) {
  input.articles = resolve(articlesDir, "index.html");

  for (const entry of readdirSync(articlesDir, { withFileTypes: true })) {
    const page = resolve(articlesDir, entry.name, "index.html");

    if (entry.isDirectory() && existsSync(page)) {
      input["article-" + entry.name] = page;
    }
  }
}

const servicesDir = resolve(rootDir, "services");
if (existsSync(servicesDir)) {
  for (const entry of readdirSync(servicesDir, { withFileTypes: true })) {
    const page = resolve(servicesDir, entry.name, "index.html");
    if (entry.isDirectory() && existsSync(page)) {
      input["service-" + entry.name] = page;
    }
  }
}

const conceptsDir = resolve(rootDir, "concepts");
if (existsSync(conceptsDir)) {
  input.concepts = resolve(conceptsDir, "index.html");
  for (const entry of readdirSync(conceptsDir, { withFileTypes: true })) {
    const page = resolve(conceptsDir, entry.name, "index.html");
    if (entry.isDirectory() && existsSync(page)) input["concept-" + entry.name] = page;
  }
}

const appsDir = resolve(rootDir, "apps");
if (existsSync(appsDir)) {
  input.apps = resolve(appsDir, "index.html");
  for (const entry of readdirSync(appsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    for (const document of ["privacy", "terms"]) {
      const page = resolve(appsDir, entry.name, document, "index.html");
      if (existsSync(page)) input[`app-${entry.name}-${document}`] = page;
    }
  }
}

export default defineConfig({
  plugins: [{
    name: "preserve-public-files",
    apply: "build",
    writeBundle(options) {
      const output = resolve(rootDir, options.dir ?? "dist");
      // Keep public metadata, sharing images and linked font licences at their original URLs.
      const files = [
        "app-ads.txt", "robots.txt", "sitemap.xml", "sitemap.txt", "CNAME", ".nojekyll",
        "assets/studio/studio-share.jpg", "assets/studio/guides-share.jpg",
        "assets/studio/heli.jpg", "assets/studio/dealer.webp", "assets/plyapp-site-preview.jpg",
        "concepts/assets/collection-preview.png", "concepts/assets/daybreak-preview.png",
        "concepts/assets/field-preview.png", "concepts/assets/luma-preview.png",
        "concepts/daybreak/assets/bricolage-OFL.txt", "concepts/daybreak/assets/dm-sans-OFL.txt",
      ];
      for (const file of files) {
        const destination = resolve(output, file);
        mkdirSync(dirname(destination), { recursive: true });
        copyFileSync(resolve(rootDir, file), destination);
      }
    },
  }],
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
  },
  build: {
    rollupOptions: {
      input,
    },
  },
});
