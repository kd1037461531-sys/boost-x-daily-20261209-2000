import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const competition = "boost-x-daily-20261209-2000";
const account = "huzhangjun21";
const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

const root = dirname(fileURLToPath(import.meta.url));
const postsPath = join(root, "POSTS.json");
const raw = readFileSync(postsPath);
const parsed = JSON.parse(raw.toString("utf8"));

if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
  throw new Error("POSTS.json must be an object with a posts array");
}

const posts = parsed.posts;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("posts must be an array of 1 to 4 URLs");
}

for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error("invalid post URL: " + post);
  }
  const handle = post.split("/")[3];
  if (handle !== account) {
    throw new Error("post is not from the expected account: " + post);
  }
}

if (new Set(posts).size !== posts.length) {
  throw new Error("duplicate post URLs");
}

const outputDir = process.env.OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });

const summary = {
  competition: competition,
  account: account,
  count: posts.length,
  posts: posts,
};

writeFileSync(join(outputDir, "POSTS.json"), raw);
chmodSync(join(outputDir, "POSTS.json"), 0o644);
writeFileSync(join(outputDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
chmodSync(join(outputDir, "summary.json"), 0o644);
