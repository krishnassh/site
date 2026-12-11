import { redirect } from "next/navigation";
import { Shell } from "@/components/blog/Shell";
import { isAdmin } from "@/lib/auth";
import { usesGithub } from "@/lib/blog/store";
import { Editor } from "../Editor";

export const dynamic = "force-dynamic";

export default async function NewPost() {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <Shell back={{ href: "/admin", label: "Posts" }}>
      <Editor
        initial={{
          slug: "",
          title: "",
          description: "",
          date: new Date().toISOString().slice(0, 10),
          draft: true,
          body: "",
        }}
        version=""
        isNew
        usesGithub={usesGithub}
      />
    </Shell>
  );
}
