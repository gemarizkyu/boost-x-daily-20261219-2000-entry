// Entry program for the make.fun "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261219-2000). Node 22, standard library only, no network.
//
// The scored artefact is the set of X posts named in POSTS.json; this program
// simply validates that list's shape and copies it to the output directory,
// byte for byte, so repeated runs produce identical output.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(sourceDir, 'POSTS.json'), 'utf8');
const parsed: unknown = JSON.parse(raw);

if (typeof parsed !== 'object' || parsed === null || !('posts' in parsed)) {
  console.error('POSTS.json must be an object with a "posts" array');
  process.exit(1);
}

const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.some((p) => typeof p !== 'string')) {
  console.error('POSTS.json "posts" must be an array of strings');
  process.exit(1);
}

const postPattern = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
for (const post of posts as string[]) {
  if (!postPattern.test(post)) {
    console.error(`Not an X post address: ${post}`);
    process.exit(1);
  }
}
if (posts.length > 4) {
  console.error('At most 4 posts may be named');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw);
console.log(`Wrote ${posts.length} post address(es) to ${join(outputDir, 'POSTS.json')}`);
