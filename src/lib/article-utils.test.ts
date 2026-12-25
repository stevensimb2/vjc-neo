import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { extractJsonObject } from "./ai-writer";
import { countWords, slugify, validateFaqJsonString } from "./article-utils";

describe("article-utils", () => {
  it("slugifies Indonesian titles cleanly", () => {
    assert.equal(
      slugify("Jasa Pasang CCTV di Jakarta Selatan — 2026!"),
      "jasa-pasang-cctv-di-jakarta-selatan-2026"
    );
    assert.equal(slugify("Caffè & Réseau"), "caffe-reseau");
  });

  it("counts words while ignoring markdown syntax, code fences, and URLs", () => {
    const md = `# Judul Artikel
Ini paragraf dengan **tebal** dan [tautan](https://vjc.my.id).
\`\`\`ts
const ignored = 123;
\`\`\`
Selesai.`;
    assert.equal(countWords(md), 9);
    assert.equal(countWords("   "), 0);
  });

  it("validates faqJson arrays and rejects malformed payloads", () => {
    assert.equal(validateFaqJsonString(null), null);
    assert.equal(validateFaqJsonString("   "), null);
    assert.equal(validateFaqJsonString("[]"), null);

    const valid = JSON.stringify([
      { question: "Berapa garansi?", answer: "Garansi resmi 2 tahun." },
    ]);
    assert.equal(validateFaqJsonString(valid), valid);

    assert.throws(() => validateFaqJsonString("{not-json"));
    assert.throws(() =>
      validateFaqJsonString(JSON.stringify([{ question: "Only question" }]))
    );
  });
});

describe("extractJsonObject", () => {
  it("extracts JSON from fenced markdown blocks and surrounding prose", () => {
    const fenced = 'Berikut hasilnya:\n```json\n{"title":"Halo","ok":true}\n```';
    assert.equal(extractJsonObject(fenced), '{"title":"Halo","ok":true}');

    const raw = 'Output: {"a": 1, "b": 2} selesai.';
    assert.equal(extractJsonObject(raw), '{"a": 1, "b": 2}');

    assert.throws(() => extractJsonObject("Tidak ada JSON di sini"));
  });
});
