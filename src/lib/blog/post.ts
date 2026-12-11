import matter from "gray-matter";

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  draft: boolean;
};

export type Post = PostMeta & { body: string };

// also keeps slugs from escaping the content folder
export const isSlug = (s: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);

export function parsePost(slug: string, source: string): Post {
  const { data, content } = matter(source);
  // yaml turns an unquoted date into a Date
  const date =
    data.date instanceof Date
      ? data.date.toISOString().slice(0, 10)
      : String(data.date ?? "");
  return {
    slug,
    title: String(data.title ?? slug),
    description: String(data.description ?? ""),
    date,
    draft: data.draft === true,
    body: content.replace(/^\n+/, ""),
  };
}

export function serializePost({ title, description, date, draft, body }: Post) {
  return matter.stringify(`\n${body.trimEnd()}\n`, {
    title,
    description,
    date,
    draft,
  });
}

export const newestFirst = (a: PostMeta, b: PostMeta) =>
  b.date.localeCompare(a.date);

export const formatDate = (date: string) => {
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? date
    : d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });
};

export const readingMinutes = (body: string) =>
  Math.max(1, Math.round(body.split(/\s+/).length / 220));
