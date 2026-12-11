"use client";

import { useEffect, useState, useTransition } from "react";
import { button, field, quiet } from "@/components/blog/styles";
import type { Post } from "@/lib/blog/post";
import { destroy, preview, save } from "./actions";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ'’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

type Props = {
  initial: Post;
  version: string;
  isNew?: boolean;
  usesGithub: boolean;
};

export function Editor({ initial, usesGithub, ...props }: Props) {
  const [isNew, setIsNew] = useState(props.isNew ?? false);
  const [post, setPost] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [version, setVersion] = useState(props.version);
  const [slugTouched, setSlugTouched] = useState(false);
  const [rendered, setRendered] = useState<React.ReactNode>(null);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [status, setStatus] = useState({ text: "", error: false });
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(post) !== JSON.stringify(saved);

  const set = (change: Partial<Post>) => {
    setPost((p) => ({ ...p, ...change }));
    setStatus({ text: "", error: false });
  };

  const onSave = () => {
    if (pending) return;
    const sending = post;
    startTransition(async () => {
      const result = await save(sending, version, isNew);
      if ("error" in result) {
        setStatus({ text: result.error!, error: true });
        return;
      }
      setSaved(sending);
      setVersion(result.version);
      setStatus({
        text: usesGithub
          ? "Committed. Live once Vercel finishes deploying."
          : "Saved to content/blog.",
        error: false,
      });
      if (isNew) {
        // only swap the url: navigating would remount and drop this state
        setIsNew(false);
        window.history.replaceState(null, "", `/admin/edit/${sending.slug}`);
      }
    });
  };

  const onPreview = () => {
    setTab("preview");
    setRendered(<p>Rendering…</p>);
    startTransition(async () => {
      const result = await preview(post.body);
      setRendered(
        "error" in result ? (
          <p className="font-mono text-sm text-red-600 dark:text-red-400">
            {result.error}
          </p>
        ) : (
          result.content
        ),
      );
    });
  };

  const onDelete = () => {
    if (!confirm(`Delete "${saved.title}"?`)) return;
    startTransition(async () => {
      const result = await destroy(post.slug, version);
      if (result?.error) setStatus({ text: result.error, error: true });
    });
  };

  // ctrl/cmd + s saves, and leaving with unsaved changes asks first
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        onSave();
      }
    };
    const leave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    // in-app links don't fire beforeunload
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest("a[href]");
      if (dirty && link && !confirm("Discard unsaved changes?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("click", click, true);
    window.addEventListener("keydown", key);
    window.addEventListener("beforeunload", leave);
    return () => {
      window.removeEventListener("click", click, true);
      window.removeEventListener("keydown", key);
      window.removeEventListener("beforeunload", leave);
    };
  });

  return (
    <div className="flex flex-col gap-3">
      <input
        value={post.title}
        onChange={(e) =>
          set({
            title: e.target.value,
            ...(isNew && !slugTouched && { slug: slugify(e.target.value) }),
          })
        }
        placeholder="Title"
        aria-label="Title"
        className={`${field} text-base font-medium`}
      />
      <input
        value={post.description}
        onChange={(e) => set({ description: e.target.value })}
        placeholder="Short description"
        aria-label="Description"
        className={field}
      />
      <div className="flex gap-3">
        <input
          value={post.slug}
          onChange={(e) => {
            setSlugTouched(true);
            set({ slug: e.target.value });
          }}
          readOnly={!isNew}
          placeholder="slug"
          aria-label="Slug"
          className={`${field} font-mono`}
        />
        <input
          type="date"
          value={post.date}
          onChange={(e) => set({ date: e.target.value })}
          aria-label="Date"
          className={`${field} w-auto`}
        />
      </div>

      <div className="mt-3 flex gap-4 border-b border-neutral-200 pb-2 dark:border-neutral-800">
        {(["write", "preview"] as const).map((name) => (
          <button
            key={name}
            type="button"
            onClick={name === "write" ? () => setTab("write") : onPreview}
            aria-pressed={tab === name}
            className={`${quiet} capitalize aria-pressed:text-neutral-900 dark:aria-pressed:text-neutral-100`}
          >
            {name}
          </button>
        ))}
      </div>

      {tab === "write" ? (
        <textarea
          value={post.body}
          onChange={(e) => set({ body: e.target.value })}
          placeholder="Write in MDX…"
          aria-label="Post body"
          className={`${field} field-sizing-content min-h-[50vh] resize-y font-mono leading-relaxed`}
        />
      ) : (
        <div className="prose min-h-[50vh] py-3">{rendered}</div>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={post.draft}
            onChange={(e) => set({ draft: e.target.checked })}
          />
          Draft
        </label>
        {!isNew && (
          <button
            type="button"
            onClick={onDelete}
            disabled={pending}
            className={quiet}
          >
            Delete
          </button>
        )}
        <button
          type="button"
          onClick={onSave}
          disabled={pending}
          className={`${button} ml-auto`}
        >
          {pending ? "Working…" : post.draft ? "Save draft" : "Publish"}
        </button>
      </div>
      <p
        role="status"
        className={`text-sm ${status.error ? "text-red-600 dark:text-red-400" : "text-neutral-500"}`}
      >
        {status.text || (dirty ? "Unsaved changes" : "")}
      </p>
    </div>
  );
}
