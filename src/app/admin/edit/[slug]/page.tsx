import { notFound, redirect } from "next/navigation";
import { Shell } from "@/components/blog/Shell";
import { isAdmin } from "@/lib/auth";
import { isSlug, parsePost } from "@/lib/blog/post";
import * as store from "@/lib/blog/store";
import { Editor } from "../../Editor";

export default async function EditPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { slug } = await params;
  const file = isSlug(slug) ? await store.read(slug) : null;
  if (!file) notFound();

  return (
    <Shell back={{ href: "/admin", label: "Posts" }}>
      <Editor
        key={slug}
        initial={parsePost(slug, file.source)}
        version={file.version}
        usesGithub={store.usesGithub}
      />
    </Shell>
  );
}
