import Link from "next/link";
import { redirect } from "next/navigation";
import { Shell } from "@/components/blog/Shell";
import { button, quiet } from "@/components/blog/styles";
import { isAdmin } from "@/lib/auth";
import { formatDate, newestFirst, parsePost } from "@/lib/blog/post";
import * as store from "@/lib/blog/store";
import { logout } from "./actions";

export default async function Admin() {
  if (!(await isAdmin())) redirect("/admin/login");

  const posts = (
    await Promise.all(
      (await store.listSlugs()).map(async (slug) => {
        const file = await store.read(slug);
        return file ? [parsePost(slug, file.source)] : [];
      }),
    )
  )
    .flat()
    .sort(newestFirst);

  return (
    <Shell back={{ href: "/blog", label: "Blog" }}>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-base font-medium">Posts</h1>
        <div className="flex items-center gap-4">
          <form action={logout}>
            <button className={quiet}>Log out</button>
          </form>
          <Link href="/admin/new" className={button}>
            New post
          </Link>
        </div>
      </div>
      {posts.length === 0 && (
        <p className="text-sm text-neutral-500">Nothing here yet.</p>
      )}
      <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/admin/edit/${post.slug}`}
              className="flex items-baseline justify-between gap-4 py-3 text-sm hover:underline underline-offset-4"
            >
              <span>{post.title}</span>
              <span className="shrink-0 text-xs text-neutral-500">
                {post.draft ? "Draft" : formatDate(post.date)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
