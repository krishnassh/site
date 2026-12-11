"use client";

import { useActionState } from "react";
import { button, field } from "@/components/blog/styles";
import { login } from "../actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, "");

  return (
    <form action={action} className="flex max-w-xs flex-col gap-3">
      <input
        type="password"
        name="password"
        placeholder="Password"
        aria-label="Password"
        autoComplete="current-password"
        required
        autoFocus
        className={field}
      />
      <button disabled={pending} className={button}>
        {pending ? "Checking…" : "Log in"}
      </button>
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </form>
  );
}
