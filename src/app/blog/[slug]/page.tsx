import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/blog/Shell";
import { renderMdx } from "@/lib/blog/mdx";
import { formatDate, readingMinutes } from "@/lib/blog/post";
import { getPost, getPosts } from "@/lib/blog/posts";

type Props = { params: Promise<{ slug: string }> };

// every post is built ahead of time, anything else is a 404
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  const { title, description, date } = post;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      publishedTime: date,
    },
    twitter: { card: "summary", title, description },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  return (
    <Shell back={{ href: "/blog", label: "Blog" }}>
      <article>
        <header className="mb-10">
          <h1 className="text-2xl font-semibold tracking-tight">
            {post.title}
          </h1>
          <p className="mt-2 text-xs text-neutral-500">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {" · "}
            {readingMinutes(post.body)} min read
            {post.draft && " · draft"}
          </p>
        </header>
        <div className="prose">{await renderMdx(post.body)}</div>
      </article>
    </Shell>
  );
}
