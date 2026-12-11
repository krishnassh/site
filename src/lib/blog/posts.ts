// what the public pages read: the files in this build
import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { isSlug, newestFirst, parsePost, type Post } from "./post";

const dir = path.join(process.cwd(), "content", "blog");

export async function getPosts(): Promise<Post[]> {
  const files = await readdir(dir).catch(() => [] as string[]);
  const posts = await Promise.all(
    files
      .filter((f) => f.endsWith(".mdx") && isSlug(f.slice(0, -4)))
      .map(async (f) =>
        parsePost(f.slice(0, -4), await readFile(path.join(dir, f), "utf8")),
      ),
  );
  // drafts only show up in `bun dev`
  return posts
    .filter((p) => !p.draft || process.env.NODE_ENV === "development")
    .sort(newestFirst);
}

export async function getPost(slug: string) {
  return (await getPosts()).find((p) => p.slug === slug) ?? null;
}
