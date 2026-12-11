import { redirect } from "next/navigation";
import { Shell } from "@/components/blog/Shell";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function Login() {
  if (await isAdmin()) redirect("/admin");

  return (
    <Shell back={{ href: "/", label: "Home" }}>
      <h1 className="mb-6 text-base font-medium">Admin</h1>
      <LoginForm />
    </Shell>
  );
}
