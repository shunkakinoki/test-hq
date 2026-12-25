import assert from "node:assert/strict";
import { test } from "node:test";
import { readdirSync, readFileSync, existsSync } from "node:fs";

const docsDir = new URL("../docs/", import.meta.url);
const pages = readdirSync(docsDir).filter((name) => name.endsWith(".html"));

// Pull every href="..." out of a page. Keeps the extractor dependency-free.
const hrefsIn = (html) => [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);

// A link is internal when it has no scheme, is not protocol-relative, and is
// not a same-page fragment.
const isInternal = (href) =>
  href !== "" && !/^[a-z][a-z0-9+.-]*:/i.test(href) && !href.startsWith("//") && !href.startsWith("#");

test("every internal link in docs/ resolves to a real file", () => {
  const broken = [];
  for (const page of pages) {
    const html = readFileSync(new URL(page, docsDir), "utf8");
    for (const href of hrefsIn(html)) {
      if (!isInternal(href)) continue;
      const target = href.split("#")[0].split("?")[0];
      if (!existsSync(new URL(target, docsDir))) broken.push(`${page} -> ${href}`);
    }
  }
  assert.deepEqual(broken, [], `broken internal links: ${broken.join(", ")}`);
});

test("signup.html continues to the welcome page described by the README", () => {
  const html = readFileSync(new URL("signup.html", docsDir), "utf8");
  const hrefs = hrefsIn(html);
  assert.ok(
    hrefs.includes("welcome.html"),
    `signup.html should link to welcome.html, found: ${JSON.stringify(hrefs)}`,
  );
});
