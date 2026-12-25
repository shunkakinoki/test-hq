import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const docsDir = resolve(dirname(fileURLToPath(import.meta.url)), "../docs");

const continueHref = () => {
  const html = readFileSync(resolve(docsDir, "signup.html"), "utf8");
  const match = html.match(/<a[^>]*id="continue"[^>]*href="([^"]+)"/);
  assert.ok(match, "signup.html should have a #continue link");
  return match[1];
};

test("signup's continue link points at a page that exists", () => {
  const href = continueHref();
  assert.ok(
    existsSync(resolve(docsDir, href)),
    `signup.html continue link "${href}" does not resolve to a file in docs/`,
  );
});

test("signup's continue link reaches the welcome page named in the README", () => {
  assert.equal(continueHref(), "welcome.html");
});
