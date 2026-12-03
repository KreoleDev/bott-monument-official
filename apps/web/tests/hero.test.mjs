import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { loadTs } from "./load-ts.mjs";

const { Hero } = loadTs("../src/components/hero.tsx");
const heading = (section) => renderToStaticMarkup(Hero({ section })).match(/<h1[^>]*>(.*?)<\/h1>/s)[1];

test("hero appends the editorial highlight to any normal title", () => {
  assert.equal(heading({ title: "bla bla", highlightedText: "blu" }), "bla bla <em>blu</em>");
});

test("an empty highlight leaves every title plain, including the former special phrase", () => {
  assert.equal(heading({ title: "Crafted to stand forever.", highlightedText: "  " }), "Crafted to stand forever.");
});

test("a highlight can stand alone and is escaped as text", () => {
  assert.equal(heading({ title: "", highlightedText: "<blu>" }), "<em>&lt;blu&gt;</em>");
});

test("title size scales the heading and keeps the current size as the default", () => {
  for (const [titleSize, scale] of [[undefined, 1], [80, 0.8], [120, 1.2], [0, 0.5], [300, 1.5]]) {
    const html = renderToStaticMarkup(Hero({ section: { title: "Title", highlightedText: "ending", titleSize } }));
    assert.ok(html.includes(`--hero-title-scale:${scale}`));
    assert.ok(html.includes("<em>ending</em>"));
  }
});
