#!/usr/bin/env node
// Checks that a server hosts this site correctly: npm run check-host -- https://demo.example.com
import { pathToFileURL } from "node:url";
import { checks } from "../src/lib/checks.js";

/** Runs every check against the server at [base], prints the results, returns how many failed. */
export async function runChecks(base) {
  let failed = 0;
  for (const { name, run } of checks) {
    try {
      const detail = await run(base);
      console.log(`ok    ${name}${detail ? ` (${detail})` : ""}`);
    } catch (error) {
      failed++;
      console.log(`FAIL  ${name}: ${error.cause?.message ?? error.message}`);
    }
  }
  console.log(failed ? `${failed} of ${checks.length} checks failed` : `all ${checks.length} checks passed`);
  return failed;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const base = process.argv[2];
  if (!base || !URL.canParse(base)) {
    console.error("usage: npm run check-host -- <url>");
    process.exit(64);
  }
  process.exit((await runChecks(base)) ? 1 : 0);
}
