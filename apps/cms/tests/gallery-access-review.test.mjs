import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
function load(relativePath) {
  const module = { exports: {} };
  const source = ts.transpileModule(readFileSync(new URL(relativePath, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(source, { module, exports: module.exports, require, process, Date });
  return module.exports;
}
const review = load("../src/api/gallery-access/utils/review.ts");

test("review tokens are secret, stored only as a hash, and expire after 14 days", () => {
  const now = Date.UTC(2026, 11, 14);
  const { token, tokenHash, expiresAt } = review.createReviewToken(now);
  assert.ok(review.isTokenShape(token));
  assert.equal(tokenHash, review.hashToken(token));
  assert.notEqual(tokenHash, token);
  assert.equal(expiresAt.getTime() - now, 14 * 24 * 60 * 60 * 1000);
  assert.equal(review.isTokenShape("short"), false);
  assert.equal(review.isTokenShape(undefined), false);
});

test("the owner email links to the review page without a login", () => {
  const url = review.reviewUrl("https://cms.example.com/", "abc_DEF-123");
  assert.equal(url, "https://cms.example.com/api/gallery-access/review?token=abc_DEF-123");
  const message = review.adminNotification({ name: "Ana <b>", email: "ana@example.com", documentId: "doc1" }, url);
  assert.match(message.text, /review\?token=abc_DEF-123/);
  assert.match(message.html, /Ana &lt;b&gt;/);
  assert.doesNotMatch(message.html, /Ana <b>/);
});

test("opening the link only shows buttons; the decision needs a form submit", () => {
  const html = review.renderReviewPage({ kind: "review", token: "t".repeat(43), name: "Ana", email: "ana@example.com" });
  assert.match(html, /<form method="post"[^>]*>[\s\S]*name="decision" value="approve"/);
  assert.match(html, /name="decision" value="decline"/);
  assert.match(html, /name="notify" value="yes"/);
  assert.match(html, /noindex/);
});

test("decline email follows the visitor's language and only includes a reason when given", () => {
  const en = review.declineEmail("Ana", "en", "");
  assert.doesNotMatch(en.text, /Reason/);
  const pt = review.declineEmail("Ana", "pt-PT", "Só para clientes.");
  assert.match(pt.subject, /galeria privada/);
  assert.match(pt.text, /Motivo: Só para clientes\./);
});
