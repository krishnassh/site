"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin, signIn, signOut } from "@/lib/auth";
import { renderMdx } from "@/lib/blog/mdx";
import { isSlug, serializePost, type Post } from "@/lib/blog/post";
import * as store from "@/lib/blog/store";

// every action is a public endpoint, so each one checks the session itself.
// they return errors instead of redirecting so unsaved writing isn't lost
const SIGNED_OUT = "Signed out. Log in from another tab, then try again.";

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

export async function login(_: string, form: FormData) {
  if (!process.env.ADMIN_PASSWORD) return "ADMIN_PASSWORD is not set";
  if (!(await signIn(String(form.get("password"))))) {
    await new Promise((r) => setTimeout(r, 1000)); // slow down guessing
    return "Wrong password";
  }
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

export async function preview(body: string) {
  if (!(await isAdmin())) return { error: SIGNED_OUT };
  try {
    return { content: await renderMdx(body) };
  } catch (e) {
    return { error: message(e) };
  }
}

export async function save(post: Post, version: string, isNew: boolean) {
  if (!(await isAdmin())) return { error: SIGNED_OUT };
  if (!post.title.trim()) return { error: "Add a title" };
  if (!isSlug(post.slug)) {
    return { error: "Slug can only use a-z, 0-9 and single dashes" };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date)) return { error: "Add a date" };
  try {
    // a post that doesn't compile would break the next deploy
    await renderMdx(post.body);
    if (isNew && (await store.read(post.slug))) {
      return { error: "A post with this slug already exists" };
    }
    // no revalidatePath here, it would re-render and reset the editor
    return {
      version: await store.write(post.slug, serializePost(post), version),
    };
  } catch (e) {
    return { error: message(e) };
  }
}

export async function destroy(slug: string, version: string) {
  if (!(await isAdmin())) return { error: SIGNED_OUT };
  try {
    await store.remove(slug, version);
  } catch (e) {
    return { error: message(e) };
  }
  revalidatePath("/admin");
  redirect("/admin");
}
