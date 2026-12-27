#!/usr/bin/env node
// Unpacks release/site.zip into an empty folder, serves it, and runs the host checks against it.
// That way the tests see what a phone would download, not dist/.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { preview } from "astro";
import { runChecks } from "./check-host.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const zip = path.join(root, "release", "site.zip");

const listed = readFileSync(path.join(root, "release", "SHA256SUMS.txt"), "utf8").split(/\s+/)[0];
if (createHash("sha256").update(readFileSync(zip)).digest("hex") !== listed) {
  console.error("error: site.zip does not match SHA256SUMS.txt");
  process.exit(1);
}

const site = mkdtempSync(path.join(tmpdir(), "site-"));
let failed = 1;
let server;
try {
  execFileSync("unzip", ["-q", zip, "-d", site]);
  server = await preview({ root, outDir: site, logLevel: "error", server: { host: "127.0.0.1", port: 4391 } });
  // Astro moves on to the next free port if this one is taken, so ask which one it got.
  failed = await runChecks(`http://127.0.0.1:${server.port}`);
} finally {
  await server?.stop();
  rmSync(site, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
