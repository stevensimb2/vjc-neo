/**
 * VJC SEO/GEO QA — verifies public pages serve expected SEO & AI-crawler signals.
 *
 * Prereq: dev/prod server running at http://localhost:3000 (override via VJC_BASE_URL).
 * Run:   npx tsx scripts/verify-seo.ts
 *
 * Prints a PASS/FAIL table; exit code 0 = all checks pass.
 */

export {};

const BASE =
  process.env.VJC_BASE_URL ?? "http://localhost:3000";

const BRAND = "Vens Jaya Computindo";
const PHONE = "+62 851 7303 8819";

interface Check {
  id: string;
  pass: boolean;
  detail: string;
}

interface PageResult {
  path: string;
  status: number | null;
  ok: boolean;
  html?: string;
  text?: string;
  checks: Check[];
}

const results: PageResult[] = [];

function record(
  path: string,
  status: number | null,
  checks: Check[],
  html?: string,
  text?: string
): void {
  results.push({
    path,
    status,
    ok: status === 200,
    html,
    text,
    checks,
  });
}

function assertChecks(
  path: string,
  checks: Array<[string, boolean, string]>
): void {
  record(
    path,
    200,
    checks.map(([id, pass, detail]) => ({ id, pass, detail }))
  );
}

function fetchStatus(url: string): Promise<number | null> {
  return fetch(url, { redirect: "follow" })
    .then((res) => res.status)
    .catch(() => null);
}

async function get(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      record(url.replace(BASE, ""), res.status, [
        { id: "http-200", pass: false, detail: `got HTTP ${res.status}` },
      ]);
      return null;
    }
    return await res.text();
  } catch {
    record(url.replace(BASE, ""), null, [
      { id: "fetch", pass: false, detail: "request failed (server not running?)" },
    ]);
    return null;
  }
}

function hasJsonLd(html: string): boolean {
  return /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>/i.test(html);
}

function jsonLdTypes(html: string): string[] {
  const types: string[] = [];
  const re = /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    try {
      const parsed = JSON.parse(m[1].trim());
      const items: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (item && typeof item === "object" && "@type" in item) {
          const t = (item as Record<string, unknown>)["@type"];
          if (typeof t === "string") types.push(t);
        }
      }
    } catch {
      types.push("(unparseable JSON-LD)");
    }
  }
  return types;
}

function looksLikePlain(body: string): boolean {
  return !/<html[\s>]/i.test(body);
}

async function main(): Promise<void> {
  const paths = ["/", "/artikel", "/kontak"];
  for (const p of paths) {
    const body = await get(`${BASE}${p}`);
    if (body === null) continue;
    const combined = body.toLowerCase();
    const hasBrand = body.includes(BRAND);
    const hasPhone =
      body.includes(PHONE) || body.includes("6285173038819");
    const types = hasJsonLd(body) ? jsonLdTypes(body) : [];
    assertChecks(p, [
      [
        "brand-visible",
        hasBrand,
        hasBrand ? `contains "${BRAND}"` : `"${BRAND}" not found`,
      ],
      [
        "phone-visible",
        hasPhone,
        hasPhone ? "contains +62 851 7303 8819" : "phone number not found",
      ],
      [
        "json-ld",
        types.length > 0,
        types.length > 0
          ? `JSON-LD found: ${[...new Set(types)].join(", ")}`
          : "no valid JSON-LD block",
      ],
      ["single-h1", (body.match(/<h1[\s>]/gi) ?? []).length === 1, `${(body.match(/<h1[\s>]/gi) ?? []).length} <h1> tag(s)`],
      [
        "utf8-indonesian-meta",
        /<meta[^>]*lang=["']id["']/i.test(body) || /<html[^>]*lang=["']id["']/i.test(body),
        combined.includes('lang="id"') ? 'lang="id" present' : "lang=\"id\" missing",
      ],
    ]);
  }

  // sitemap.xml
  {
    const body = await get(`${BASE}/sitemap.xml`);
    if (body !== null) {
      const urls = (body.match(/<url>/g) ?? []).length;
      assertChecks("/sitemap.xml", [
        ["xml", body.includes("<sitemapindex") || body.includes("<urlset") || body.includes("<url>"), "valid sitemap root"],
        ["url-entries", urls > 0, `${urls} <url> entries`],
      ]);
    }
  }

  // robots.txt
  {
    const body = await get(`${BASE}/robots.txt`);
    if (body !== null) {
      const aiDirectives =
        /gptbot|perplexitybot|claudebot|chatgpt|perplexity/i.test(body);
      assertChecks("/robots.txt", [
        [
          "user-agent-rules",
          /user-agent/i.test(body),
          body.includes("User-agent") ? "User-agent rules present" : "no User-agent rules",
        ],
        [
          "ai-crawler-directives",
          aiDirectives,
          aiDirectives ? "AI crawler directives found" : "no AI crawler directives (GPTBot/PerplexityBot/…)",
        ],
      ]);
    }
  }

  // llms.txt + llms-full.txt (AI-crawler-friendly content files)
  for (const p of ["/llms.txt", "/llms-full.txt"]) {
    const body = await get(`${BASE}${p}`);
    if (body !== null) {
      const lines = body.trim().split("\n").length;
      assertChecks(p, [
        [
          "plain-text",
          looksLikePlain(body),
          "plain-text content",
        ],
        [
          "non-empty",
          lines > 1,
          `${lines} lines`,
        ],
        [
          "brand-consistent",
          body.includes(BRAND),
          body.includes(BRAND) ? "mentions VJC" : "brand not mentioned",
        ],
        [
          "contact-present",
          body.includes(PHONE) || body.includes("6285173038819") || body.includes("wa.me/6285173038819"),
          "phone / wa.me link present",
        ],
      ]);
    }
  }

  // summary table
  console.log(`\nVJC SEO/GEO QA — base ${BASE}\n`);
  let allPass = true;
  for (const r of results) {
    const passChecks = r.checks.filter((c) => c.pass).length;
    const pageOk = r.ok && passChecks === r.checks.length;
    if (!pageOk) allPass = false;
    console.log(
      `${pageOk ? "✅ PASS" : "❌ FAIL"}  ${r.path.padEnd(14)} (HTTP ${r.status ?? "ERR"}, ${passChecks}/${r.checks.length} checks)`
    );
    for (const c of r.checks) {
      if (!c.pass) console.log(`        ✗ ${c.id}: ${c.detail}`);
    }
  }

  console.log(allPass ? "\nALL CHECKS PASSED." : "\nSOME CHECKS FAILED — see details above.");
  process.exitCode = allPass ? 0 : 1;
}

main();
