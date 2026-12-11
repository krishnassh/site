import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/blog/Shell";
import { profile } from "@/data/profile";
import { formatDate } from "@/lib/blog/post";
import { getPosts } from "@/lib/blog/posts";

const description = `Writing by ${profile.name}.`;

export const metadata: Metadata = {
  title: "Blog",
  description,
  alternates: {
    canonical: "/blog",
    types: { "application/rss+xml": "/blog/rss.xml" },
  },
  openGraph: { type: "website", url: "/blog", title: "Blog", description },
};

export default async function Blog() {
  const posts = await getPosts();

  return (
    <Shell back={{ href: "/", label: "Home" }}>
      <h1 className="mb-8 text-base font-medium">Blog</h1>
      {posts.length === 0 && (
        <p className="text-sm text-neutral-500">No posts yet.</p>
      )}
      <ul className="space-y-6">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} className="group block">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-sm font-medium group-hover:underline underline-offset-4">
                  {post.title}
                  {post.draft && (
                    <span className="ml-2 text-neutral-500">(draft)</span>
                  )}
                </h2>
                <time
                  dateTime={post.date}
                  className="shrink-0 text-xs text-neutral-500"
                >
                  {formatDate(post.date)}
                </time>
              </div>
              {post.description && (
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  {post.description}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
