import { NameCard } from "@/components/name-card/NameCard";
import { About } from "@/components/sections/About";
import { Buttons } from "@/components/sections/Buttons";
import { Projects } from "@/components/sections/Projects";
import { Tools } from "@/components/sections/Tools";
import { Videos } from "@/components/sections/Videos";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { profile } from "@/data/profile";
import { getBio, getOrgs, getRepos } from "@/lib/github";

// has to be a plain number, keep it matching refreshSeconds in data/repos.ts
export const revalidate = 150;

export default async function Home() {
  const [repos, orgs, bio] = await Promise.all([getRepos(), getOrgs(), getBio()]);

  return (
    <>
      <div className="relative mx-auto max-w-4xl px-6 pt-16 md:grid md:grid-cols-[200px_1fr] md:gap-10">
        <ThemeToggle />
        <Sidebar bio={bio} orgs={orgs} />
        <main className="min-w-0">
          <NameCard name={profile.name} />
          <About />
          <Tools />
          <Buttons />
        </main>
      </div>
      <Videos />
      <Projects repos={repos} />
    </>
  );
}
