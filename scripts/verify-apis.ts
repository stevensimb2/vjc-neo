/**
 * VJC API QA — verifies public endpoints work and admin endpoints are auth-gated.
 *
 * Prereq: dev/prod server running at http://localhost:3000 (override via VJC_BASE_URL).
 * Run:   npx tsx scripts/verify-apis.ts
 *
 * Tests:
 * - POST /api/public/track      → 200/201 (analytics event accepted)
 * - POST /api/public/leads      → 200/201 (lead accepted), zod 400 on bad payload
 * - GET/POST /api/admin/*      → 401 when unauthenticated
 *
 * Prints a PASS/FAIL table; exit code 0 = all checks pass.
 */

export {};

const BASE = process.env.VJC_BASE_URL ?? "http://localhost:3000";

interface Check {
  label: string;
  pass: boolean;
  detail: string;
}

const checks: Check[] = [];

function addCheck(label: string, pass: boolean, detail: string): void {
  checks.push({ label, pass, detail });
  console.log(`${pass ? "✅ PASS" : "❌ FAIL"}  ${label.padEnd(44)} ${detail}`);
}

async function postJson(
  path: string,
  body: unknown
): Promise<{ status: number; text: string } | null> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      redirect: "follow",
    });
    const text = await res.text();
    return { status: res.status, text };
  } catch {
    return null;
  }
}

async function main(): Promise<void> {
  console.log(`VJC API QA — base ${BASE}\n`);

  // 0. server reachable
  const root = await fetch(`${BASE}/`, { method: "GET" }).catch(() => null);
  if (!root) {
    addCheck("server reachable", false, `${BASE} is not reachable`);
    process.exitCode = 1;
    return;
  }
  addCheck("server reachable", true, `GET / → HTTP ${root.status}`);

  // 1. POST /api/public/track
  {
    const body: Record<string, unknown> = {
      eventType: "page_view",
      path: "/qa-verify",
      referrer: "https://qa.local/",
      utmSource: "qa",
      utmMedium: "test",
      utmCampaign: "verify-apis",
    };
    const res = await postJson("/api/public/track", body);
    if (!res) {
      addCheck("POST /api/public/track", false, "request failed");
    } else {
      const ok = res.status === 200 || res.status === 201;
      addCheck(
        "POST /api/public/track (valid payload)",
        ok,
        `HTTP ${res.status} ${ok ? "" : "(expected 200/201)"}`
      );
    }

    // invalid payload should be rejected with 400
    const bad = await postJson("/api/public/track", { bogus: true });
    if (!bad) {
      addCheck("POST /api/public/track (bad payload → 400)", false, "request failed");
    } else {
      addCheck(
        "POST /api/public/track (bad payload → 400)",
        bad.status === 400,
        `HTTP ${bad.status} ${bad.status === 400 ? "" : "(expected 400)"}`
      );
    }
  }

  // 2. POST /api/public/leads
  {
    const lead = {
      name: "QA Test Lead",
      phone: "+62 812-0000-0000",
      email: "qa-test@example.com",
      city: "Jakarta",
      propertyType: "Kantor",
      message: "QA verification payload from scripts/verify-apis.ts",
      source: "qa-script",
      utmSource: "qa",
      utmMedium: "script",
      utmCampaign: "verify-apis",
    };
    const res = await postJson("/api/public/leads", lead);
    if (!res) {
      addCheck("POST /api/public/leads (valid payload)", false, "request failed");
    } else {
      const ok = res.status === 200 || res.status === 201;
      addCheck(
        "POST /api/public/leads (valid payload)",
        ok,
        `HTTP ${res.status} ${ok ? "" : "(expected 200/201)"}`
      );
    }

    // missing required name should be rejected
    const bad = await postJson("/api/public/leads", {
      phone: "+62 812-0000-0000",
    });
    if (!bad) {
      addCheck("POST /api/public/leads (bad payload → 400)", false, "request failed");
    } else {
      addCheck(
        "POST /api/public/leads (bad payload → 400)",
        bad.status === 400,
        `HTTP ${bad.status} ${bad.status === 400 ? "" : "(expected 400)"}`
      );
    }
  }

  // 3. Protected admin & leads-finder APIs must be 401 unauthenticated
  {
    const getAuthPaths = [
      "/api/admin/leads",
      "/api/admin/articles",
      "/api/admin/settings",
      "/api/leads-finder/leads",
    ];
    let all401 = true;
    const details: string[] = [];
    for (const p of getAuthPaths) {
      try {
        const res = await fetch(`${BASE}${p}`, {
          method: "GET",
          redirect: "manual",
        });
        const status = res.status;
        res.body?.cancel().catch(() => {});
        const ok = status === 401;
        if (!ok) all401 = false;
        details.push(`${p}→${status}`);
      } catch {
        all401 = false;
        details.push(`${p}→ERR`);
      }
    }
    addCheck(
      "GET admin/leads-finder unauth → 401",
      all401,
      details.join(", ")
    );

    const postAuthPaths = [
      "/api/admin/articles",
      "/api/leads-finder/search",
      "/api/leads-finder/send-email",
    ];
    let postAll = true;
    const postDetails: string[] = [];
    for (const p of postAuthPaths) {
      const res = await postJson(p, {});
      if (!res) {
        postAll = false;
        postDetails.push(`${p}→ERR`);
      } else {
        const status = res.status;
        const ok = status === 401 || status === 400;
        if (!ok) postAll = false;
        postDetails.push(`${p}→${status}`);
      }
    }
    addCheck(
      "POST admin/leads-finder unauth → 401/400",
      postAll,
      postDetails.join(", ")
    );
  }

  // summary
  const passed = checks.filter((c) => c.pass).length;
  console.log(`\n${passed}/${checks.length} API checks passed.`);
  process.exitCode = passed === checks.length ? 0 : 1;
}

main();
