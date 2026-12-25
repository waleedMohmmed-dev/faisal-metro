// Metro El Faisal — Production Diagnostic Utility (TEMPORARY, LOCAL-ONLY)
//
// SAFETY CONTRACT:
//   - READ-ONLY checks only. This script never inserts, updates, or deletes
//     any production records, and never calls order-creation RPCs.
//   - Never prints API keys, tokens, request bodies, or customer data.
//   - Must run locally only. NEVER deploy this as a public API route.
//
// HOW TO RUN (from the project root):
//   1. Set the environment variable locally first (PowerShell):
//        $env:SUPABASE_SERVICE_ROLE_KEY = "<paste key here>"
//      (Linux/macOS: export SUPABASE_SERVICE_ROLE_KEY="<paste key here>")
//   2. Update the PRODUCTION_URL constant below with the real deployed URL.
//   3. Run:
//        npx tsx diagnostic/supabase-diagnostic.ts
//
// This file is a temporary diagnostic tool and should be deleted after
// production verification is complete.

import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

// ---------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------

// Owner: replace this with the actual deployed production URL before running.
const PRODUCTION_URL = process.env.DIAGNOSTIC_PRODUCTION_URL || "https://REPLACE-WITH-PRODUCTION-URL";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xrawolclddupqevohtbc.supabase.co";

// Read from environment only — the value is NEVER printed or logged.
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// ---------------------------------------------------------------------
// Result tracking
// ---------------------------------------------------------------------

type Status = "PASS" | "FAIL" | "NOT_RUN";

interface CheckResult {
  check: string;
  status: Status;
  details: string;
}

const results: CheckResult[] = [];

function record(check: string, status: Status, details: string): void {
  results.push({ check, status, details });
  const emoji = status === "PASS" ? "[PASS]" : status === "FAIL" ? "[FAIL]" : "[NOT RUN]";
  console.log(`${emoji} ${check} — ${details}`);
}

/**
 * Redact any accidental secret material from an error message before logging.
 * Only the first 200 characters of the message are kept, and key-like
 * patterns are masked.
 */
function safeMessage(err: unknown): string {
  let msg = err instanceof Error ? err.message : String(err);
  // Mask anything that looks like a JWT or a Supabase secret key.
  msg = msg.replace(/sb_secret_[A-Za-z0-9_-]+/g, "sb_secret_[REDACTED]");
  msg = msg.replace(/sb_publishable_[A-Za-z0-9_-]+/g, "sb_publishable_[REDACTED]");
  msg = msg.replace(/eyJ[A-Za-z0-9._-]+/g, "[REDACTED_JWT]");
  // Long random strings (potential keys) are truncated defensively.
  if (msg.length > 200) msg = msg.slice(0, 200) + "…[truncated]";
  return msg;
}

// ---------------------------------------------------------------------
// Check 0 — Environment variables present
// ---------------------------------------------------------------------

function checkEnvVars(): void {
  if (SUPABASE_SERVICE_ROLE_KEY) {
    record(
      "env_service_role_key_present",
      "PASS",
      "SUPABASE_SERVICE_ROLE_KEY is set in the local environment (value not shown)."
    );
  } else {
    record(
      "env_service_role_key_present",
      "FAIL",
      "SUPABASE_SERVICE_ROLE_KEY is not set. Export it locally before running this script."
    );
  }
}

// ---------------------------------------------------------------------
// Check 1 — Admin client initialization + key acceptance
// ---------------------------------------------------------------------

/**
 * Verifies the same configuration the app's getSupabaseAdmin() uses:
 * createClient(url, service_role_key). A lightweight, read-only SELECT
 * proves the key is ACCEPTED by the Supabase project (invalid keys are
// rejected with 401 on the very first request).
 */
async function checkAdminClientInitialization(client: SupabaseClient): Promise<void> {
  const check = "admin_client_initialization";
  try {
    // Read-only: select a single id from products. No writes of any kind.
    const { error } = await client.from("products").select("id").limit(1);
    if (error) {
      // Distinguish auth failures from other errors.
      if (error.message.toLowerCase().includes("invalid api key") || error.message.toLowerCase().includes("jwt")) {
        record(check, "FAIL", `Supabase rejected the service key (auth failure): ${safeMessage(error)}`);
      } else {
        record(check, "FAIL", `Supabase query error (key may be valid, DB issue): ${safeMessage(error)}`);
      }
      return;
    }
    record(
      check,
      "PASS",
      "Admin client initialized and the service key was ACCEPTED by the Supabase project (read-only query succeeded)."
    );
  } catch (err) {
    // Network-level failure (DNS, timeout, connection refused).
    record(check, "FAIL", `Network/connection exception: ${safeMessage(err)}`);
  }
}

// ---------------------------------------------------------------------
// Check 2 — Read-only connectivity to the products table
// ---------------------------------------------------------------------

async function checkReadOnlyConnectivity(client: SupabaseClient): Promise<void> {
  const check = "supabase_read_only_connectivity";
  try {
    // Read-only count query — confirms connectivity without fetching data.
    const { count, error } = await client
      .from("products")
      .select("id", { count: "exact", head: true });
    if (error) {
      record(check, "FAIL", `Read-only query failed: ${safeMessage(error)}`);
      return;
    }
    record(
      check,
      "PASS",
      `Connected to the Metro El Faisal Supabase project; products table accessible (row count: ${count ?? "unknown"}).`
    );
  } catch (err) {
    record(check, "FAIL", `Connectivity exception: ${safeMessage(err)}`);
  }
}

// ---------------------------------------------------------------------
// Check 3 — /api/orders endpoint rejects invalid input BEFORE any DB work
// ---------------------------------------------------------------------

/**
 * Sends an intentionally INVALID request (missing customerName and items)
 * to the DEPLOYED /api/orders endpoint. The expected result is HTTP 400
 * (application validation error) — this happens BEFORE any database
 * insertion, so no production data is touched.
 *
 * Classification:
 *   - HTTP 400            → PASS (application validation rejected it)
 *   - HTTP 401/403        → FAIL (unexpected auth requirement on public checkout)
 *   - HTTP 422            → FAIL (validation passed but DB/RPC rejected — means
 *                             request reached the DB layer; investigate)
 *   - HTTP 5xx            → FAIL (server-side error; check deployment logs)
 *   - network exception   → FAIL (HTTP/network failure)
 */
async function checkOrdersEndpointValidation(): Promise<void> {
  const check = "orders_endpoint_rejects_invalid_input";
  const url = `${PRODUCTION_URL.replace(/\/$/, "")}/api/orders`;

  if (PRODUCTION_URL.includes("REPLACE-WITH")) {
    record(
      check,
      "NOT_RUN",
      "PRODUCTION_URL not configured. Set DIAGNOSTIC_PRODUCTION_URL or edit PRODUCTION_URL in this script."
    );
    return;
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // Deliberately incomplete payload: no customerName, no items array.
      body: JSON.stringify({ customerPhone: "not-a-valid-phone" }),
    });

    if (response.status === 400) {
      record(
        check,
        "PASS",
        `Deployed endpoint returned HTTP 400 — invalid input rejected at validation layer, before any database write.`
      );
    } else if (response.status === 422 || response.status === 201 || response.status === 200) {
      record(
        check,
        "FAIL",
        `Endpoint returned HTTP ${response.status} for an invalid payload — request may have reached the database layer. Investigate immediately.`
      );
    } else if (response.status >= 500) {
      record(
        check,
        "FAIL",
        `Endpoint returned HTTP ${response.status} (server error) — check Vercel deployment logs.`
      );
    } else {
      record(
        check,
        "FAIL",
        `Unexpected HTTP ${response.status} for invalid input (expected 400).`
      );
    }
    // NOTE: the response body is intentionally NOT read or logged.
  } catch (err) {
    record(check, "FAIL", `HTTP/network failure contacting the endpoint: ${safeMessage(err)}`);
  }
}

// ---------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------

async function main(): Promise<void> {
  console.log("============================================================");
  console.log("Metro El Faisal — Production Diagnostic (read-only, local)");
  console.log("============================================================\n");

  // 0. Environment variables
  checkEnvVars();

  if (!SUPABASE_SERVICE_ROLE_KEY) {
    console.log("\nAborting: cannot run Supabase checks without the service key.");
    printSummary();
    process.exit(1);
  }

  // Initialize the admin client exactly the way lib/supabase/server.ts does.
  const client: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Admin client initialization + key acceptance
  await checkAdminClientInitialization(client);

  // 2. Read-only connectivity
  await checkReadOnlyConnectivity(client);

  // 3. Deployed /api/orders validation (invalid request → expect 400)
  await checkOrdersEndpointValidation();

  printSummary();
}

function printSummary(): void {
  console.log("\n------------------------------------------------------------");
  console.log("DIAGNOSTIC SUMMARY");
  console.log("------------------------------------------------------------");
  for (const r of results) {
    console.log(`${r.status.padEnd(8)} ${r.check}`);
  }

  const pass = results.filter((r) => r.status === "PASS").length;
  const fail = results.filter((r) => r.status === "FAIL").length;
  const notRun = results.filter((r) => r.status === "NOT_RUN").length;

  console.log("------------------------------------------------------------");
  console.log(`PASS: ${pass} | FAIL: ${fail} | NOT RUN: ${notRun}`);
  console.log("------------------------------------------------------------");
  console.log("\nReminders:");
  console.log("  - This script is READ-ONLY: no records were created, updated, or deleted.");
  console.log("  - No API keys or customer data were printed.");
  console.log("  - OPTIONAL checkout test (creates a REAL order) must be run MANUALLY");
  console.log("    by the owner through the normal storefront checkout flow — not by this script.");
  console.log("  - Delete this diagnostic folder after production verification is complete.");
}

main().catch((err) => {
  console.error("Fatal diagnostic error:", safeMessage(err));
  process.exit(1);
});
