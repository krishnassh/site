import type { MetadataRoute } from "next";
import { profile } from "@/data/profile";
import { getPosts } from "@/lib/blog/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  return [
    { url: profile.siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${profile.siteUrl}/blog`, changeFrequency: "weekly" },
    ...posts.map((p) => ({
      url: `${profile.siteUrl}/blog/${p.slug}`,
      lastModified: p.date || undefined,
    })),
  ];
}
