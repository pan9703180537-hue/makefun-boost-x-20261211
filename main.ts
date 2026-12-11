// Counter for the 2026-12-11 Boost X round (boost-x-daily-20261210-2000).
// Loads the post list, validates each address, drops repeats, caps the
// entry at four posts, and records the result as posts.counts.json.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_POSTS = 4;
const ADDRESS = /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function loadAddresses(dir: string): string[] {
  const raw: unknown = JSON.parse(readFileSync(join(dir, "POSTS.json"), "utf8"));
  if (typeof raw !== "object" || raw === null) return [];
  const value = (raw as Record<string, unknown>).posts;
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function pickEntry(addresses: string[]): string[] {
  const picked: string[] = [];
  for (const address of addresses) {
    if (!ADDRESS.test(address)) {
      console.warn(`ignoring malformed address: ${address}`);
    } else if (picked.includes(address)) {
      console.warn(`ignoring repeated address: ${address}`);
    } else {
      picked.push(address);
    }
    if (picked.length === MAX_POSTS) break;
  }
  return picked;
}

const scriptDir = dirname(fileURLToPath(import.meta.url));
const sourceDir = process.env.MAKEFUN_BOT_DIR ?? scriptDir;
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(sourceDir, "output");

const entry = pickEntry(loadAddresses(sourceDir));
if (entry.length === 0) console.warn("warning: the entry names no valid post");
mkdirSync(targetDir, { recursive: true });
const report = { posts: entry, count: entry.length };
writeFileSync(join(targetDir, "posts.counts.json"), JSON.stringify(report, null, 2) + "\n");
entry.forEach((address, index) => console.log(`post ${index + 1}: ${address}`));
console.log(`entry holds ${entry.length} post(s)`);
