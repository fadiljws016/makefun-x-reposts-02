// Entry program for the make.fun bounty "makefun-x-reposts-02"
// (Get the most reposts and likes on make.fun's newest X posts).
//
// The entry itself is a set of posts on X, all from one public account
// (@BokutoKota175), each one a quote of — or a direct reply to — a different
// post from make.fun's pool on x.com/makefunai, with @makefunai and the
// entrant's play code in each post's own words. POSTS.json at this
// repository's root names those posts' addresses, and make.fun reads their
// reposts, quotes and likes from X itself. Nothing this program prints or
// writes about the posts is scored.
//
// All the grader asks of this program (Node 22, standard library only, no
// network) is that it hand the list over: copy POSTS.json from the
// repository root into the output directory, byte for byte, and exit 0.
// The run must be deterministic — same input file, same output file, every
// time — so there is no clock, no randomness and no environment-dependent
// content in what gets written.
//
// Local run, mirroring the grader's environment variables:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourcePath = join(botDir, 'POSTS.json');
const targetPath = join(outputDir, 'POSTS.json');

mkdirSync(outputDir, { recursive: true });

let size: number;
try {
  size = statSync(sourcePath).size;
} catch {
  console.error(`POSTS.json is missing at ${sourcePath}; nothing to hand in.`);
  process.exit(1);
}
if (size === 0) {
  console.error('POSTS.json is empty; it must name at least one post on X.');
  process.exit(1);
}

// Validate before handing the list over: POSTS.json must parse as JSON and
// name at least one post, as an object with a "posts" array of X post
// addresses. A malformed list fails here with a clear message instead of
// being copied through for the grader to trip over.
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(sourcePath, 'utf8'));
} catch {
  console.error('POSTS.json is not valid JSON; nothing to hand in.');
  process.exit(1);
}
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0) {
  console.error('POSTS.json must hold a non-empty "posts" array.');
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== 'string' || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(post)) {
    console.error(`POSTS.json names something that is not an X post address: ${String(post)}`);
    process.exit(1);
  }
}

copyFileSync(sourcePath, targetPath);
console.log(`POSTS.json handed over: ${posts.length} post(s), ${size} bytes.`);
