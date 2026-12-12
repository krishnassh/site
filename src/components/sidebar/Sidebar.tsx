import { profile } from "@/data/profile";
import type { Org } from "@/lib/github";
import { Avatar } from "./Avatar";
import { Buttons } from "./Buttons";
import { Links } from "./Links";
import { Orgs } from "./Orgs";

export function Sidebar({ bio, orgs }: { bio: string | null; orgs: Org[] }) {
  return (
    <aside className="mb-10 md:mb-0">
      <Avatar src={profile.avatar} alt={profile.name} />
      <h1 className="text-base font-medium text-neutral-900 dark:text-neutral-100">
        {profile.name}
      </h1>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        {bio ?? profile.tagline}
      </p>
      <Links />
      <Orgs orgs={orgs} />
      <Buttons />
    </aside>
  );
}
