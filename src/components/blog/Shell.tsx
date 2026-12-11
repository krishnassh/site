import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

// narrow single column used by the blog and admin pages
export function Shell({
  back,
  children,
}: {
  back: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <div className="relative mx-auto max-w-2xl px-6 py-16">
      <ThemeToggle />
      <Link
        href={back.href}
        className="mb-10 flex h-9 w-fit items-center text-sm text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
      >
        ← {back.label}
      </Link>
      <main>{children}</main>
    </div>
  );
}
