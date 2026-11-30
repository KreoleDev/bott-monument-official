import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/seeds/contact-details.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

test("bootstrap fills missing contact introductions and preserves edited or cleared text", async () => {
  const context = { exports: {} };
  vm.runInNewContext(compiled, context);
  const rows = [{ directContactIntro: null }, { directContactIntro: "Talk to our artist." }, { directContactIntro: "" }];
  const strapi = {
    db: {
      query(uid) {
        assert.equal(uid, "contact.details");
        return {
          async updateMany({ where, data }) {
            assert.equal(where.directContactIntro.$null, true);
            for (const row of rows) {
              if (row.directContactIntro === null) Object.assign(row, data);
            }
          },
        };
      },
    },
  };
  await context.exports.seedContactDetails(strapi);
  assert.equal(rows[0].directContactIntro, "Speak directly with Drew, the artist.");
  rows[0].directContactIntro = "Speak with Drew.";
  await context.exports.seedContactDetails(strapi);
  assert.equal(rows[0].directContactIntro, "Speak with Drew.");
  assert.equal(rows[1].directContactIntro, "Talk to our artist.");
  assert.equal(rows[2].directContactIntro, "");
});
