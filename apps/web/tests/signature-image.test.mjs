import test from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./load-ts.mjs";

const { removeSignatureBackground } = loadTs("../src/lib/signature-image.ts");

function fixture(background, ink) {
  const data = new Uint8ClampedArray(Array.from({ length: 9 }, () => background).flat());
  data.set(ink, 16);
  return data;
}

test("white paper becomes transparent while black signature strokes remain", () => {
  const data = fixture([255, 255, 255, 255], [0, 0, 0, 255]);
  removeSignatureBackground(data, 3, 3);
  assert.equal(data[3], 0);
  assert.deepEqual(Array.from(data.slice(16, 20)), [0, 0, 0, 255]);
});

test("colored plain backgrounds are removed and soft edges retain partial opacity", () => {
  const data = fixture([230, 220, 190, 255], [115, 110, 95, 255]);
  removeSignatureBackground(data, 3, 3);
  assert.equal(data[3], 0);
  assert.ok(data[19] > 0 && data[19] < 255);
});

test("light signatures on dark backgrounds are preserved", () => {
  const data = fixture([0, 0, 0, 255], [255, 255, 255, 255]);
  removeSignatureBackground(data, 3, 3);
  assert.equal(data[3], 0);
  assert.deepEqual(Array.from(data.slice(16, 20)), [255, 255, 255, 255]);
});

test("already-transparent signatures are unchanged", () => {
  const data = fixture([0, 0, 0, 0], [10, 20, 30, 180]);
  const before = data.slice();
  removeSignatureBackground(data, 3, 3);
  assert.deepEqual(data, before);
});
