// what the admin reads and writes. on vercel the disk is read only, so changes
// are committed to github (which redeploys). locally it just edits the files
import "server-only";
import { mkdir, readdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { isSlug } from "./post";

const FOLDER = "content/blog";
const repo = process.env.BLOG_REPO ?? "krishnassh/site";
const branch = process.env.BLOG_BRANCH ?? "main";
const dir = path.join(process.cwd(), "content", "blog");

export const usesGithub = Boolean(process.env.VERCEL);

// `version` is the blob sha on github, used to avoid overwriting newer changes
export type Stored = { source: string; version: string };

async function github(url: string, init: RequestInit = {}) {
  const token = process.env.BLOG_GITHUB_TOKEN;
  if (!token) throw new Error("BLOG_GITHUB_TOKEN is not set");
  const res = await fetch(`https://api.github.com/repos/${repo}/${url}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (res.status === 404 && !init.method) return null;
  if (res.status === 409 || res.status === 422) {
    throw new Error("The post changed on GitHub, reload and try again");
  }
  if (!res.ok) throw new Error(`GitHub said ${res.status} ${res.statusText}`);
  return res.json();
}

function file(slug: string) {
  if (!isSlug(slug)) throw new Error("Invalid slug");
  return `${slug}.mdx`;
}

export async function listSlugs(): Promise<string[]> {
  const names: string[] = usesGithub
    ? ((await github(`contents/${FOLDER}?ref=${branch}`)) ?? []).map(
        (f: { name: string }) => f.name,
      )
    : await readdir(dir).catch(() => []);
  return names
    .filter((n) => n.endsWith(".mdx"))
    .map((n) => n.slice(0, -4))
    .filter(isSlug);
}

export async function read(slug: string): Promise<Stored | null> {
  const name = file(slug);
  if (usesGithub) {
    const data = await github(`contents/${FOLDER}/${name}?ref=${branch}`);
    return data
      ? {
          source: Buffer.from(data.content, "base64").toString("utf8"),
          version: data.sha,
        }
      : null;
  }
  try {
    return {
      source: await readFile(path.join(dir, name), "utf8"),
      version: "",
    };
  } catch {
    return null;
  }
}

// returns the new version. pass an empty version to create a file
export async function write(slug: string, source: string, version: string) {
  const name = file(slug);
  if (usesGithub) {
    const data = await github(`contents/${FOLDER}/${name}`, {
      method: "PUT",
      body: JSON.stringify({
        message: `blog: ${version ? "update" : "add"} ${slug}`,
        content: Buffer.from(source).toString("base64"),
        branch,
        sha: version || undefined,
      }),
    });
    return data.content.sha as string;
  }
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), source);
  return "";
}

export async function remove(slug: string, version: string) {
  const name = file(slug);
  if (usesGithub) {
    await github(`contents/${FOLDER}/${name}`, {
      method: "DELETE",
      body: JSON.stringify({
        message: `blog: delete ${slug}`,
        sha: version,
        branch,
      }),
    });
    return;
  }
  await unlink(path.join(dir, name));
}
