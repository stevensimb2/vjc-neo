import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildProposalEmailHtml } from "./azure-email";
import {
  isValidEmailAddress,
  normalizeDedupeKey,
  renderTemplateText,
} from "./outreach-utils";

describe("outreach-utils", () => {
  it("validates email addresses and rejects CRLF header injection", () => {
    assert.equal(isValidEmailAddress("halo@vjc.my.id"), true);
    assert.equal(isValidEmailAddress("bad-email"), false);
    assert.equal(isValidEmailAddress("a@b"), false);
    assert.equal(isValidEmailAddress("ok@example.com\r\nBcc:evil@x.com"), false);
    assert.equal(isValidEmailAddress(""), false);
  });

  it("renders template variables without mutating $ replacement tokens", () => {
    const rendered = renderTemplateText(
      "Halo {{businessName}} di {{city}} — WA {{senderPhone}}",
      {
        businessName: "PT Maju $& Sejahtera",
        city: "Bekasi",
        senderPhone: "+62 851 7303 8819",
      }
    );
    assert.equal(
      rendered,
      "Halo PT Maju $& Sejahtera di Bekasi — WA +62 851 7303 8819"
    );
  });

  it("normalizes deduplication keys consistently", () => {
    assert.equal(
      normalizeDedupeKey("  PT   Contoh   Jaya ", " Jakarta  Selatan "),
      "pt contoh jaya::jakarta selatan"
    );
  });
});

describe("buildProposalEmailHtml", () => {
  it("escapes HTML/script tags and renders bullet lists properly", () => {
    const html = buildProposalEmailHtml(
      `Halo <script>alert("x")</script>\n\n- Survey gratis\n- Garansi resmi`,
      {
        businessName: "Vens Jaya Computindo",
        senderPhone: "+62 851 7303 8819",
        businessWhatsapp: "6285173038819",
      }
    );

    assert.equal(html.includes("<script>"), false);
    assert.equal(html.includes("&lt;script&gt;"), true);
    assert.equal(html.includes("<ul "), true);
    assert.equal(html.includes("Survey gratis"), true);
    assert.equal(html.includes("https://wa.me/6285173038819"), true);
  });
});
