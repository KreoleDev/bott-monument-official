import { test } from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./load-ts.mjs";

function previewRoute() {
  let enabled = 0;
  const route = loadTs("../src/app/api/preview/route.ts", {
    env: { PREVIEW_SECRET: "preview-test-secret" },
    mocks: {
      "next/headers": { draftMode: async () => ({ enable: () => enabled++ }) },
    },
  });
  return { ...route, enabled: () => enabled };
}

test("preview stays on the browser's public host behind Railway's proxy", async () => {
  const route = previewRoute();
  const response = await route.GET(new Request(
    "https://localhost:8080/api/preview?secret=preview-test-secret&path=/en",
  ));
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("location"), "/en");
  assert.equal(new URL(response.headers.get("location"), "https://bottmonument.com/api/preview").origin,
    "https://bottmonument.com");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  assert.equal(route.enabled(), 1);
});

test("preview rejects external destinations before enabling draft mode", async () => {
  const route = previewRoute();
  const response = await route.GET(new Request(
    "https://localhost:8080/api/preview?secret=preview-test-secret&path=//example.com/en",
  ));
  assert.equal(response.status, 400);
  assert.equal(route.enabled(), 0);
});

test("preview requires the configured secret", async () => {
  const route = previewRoute();
  const response = await route.GET(new Request(
    "https://localhost:8080/api/preview?secret=wrong&path=/en",
  ));
  assert.equal(response.status, 401);
  assert.equal(route.enabled(), 0);
});
