import { headers } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createSSRClient } from "@/lib/supabase/ssr";
import { AdminShell } from "@/components/admin/admin-layout";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The login page lives under /admin but must NOT be redirected to itself
  // (that would be an infinite redirect loop). The middleware forwards the
  // current pathname via the `x-admin-pathname` request header for exactly
  // this decision.
  const headerStore = await headers();
  const pathname = headerStore.get("x-admin-pathname") ?? "/admin";
  const isLoginPage = pathname.startsWith("/admin/login");

  await connection();
  const supabase = await createSSRClient();

  const { data: { user } } = await supabase.auth.getUser();

  // On the login page with no session, render the login form directly.
  if (isLoginPage && !user) {
    return <>{children}</>;
  }

  // On the login page WITH a session, send them to the dashboard.
  if (isLoginPage && user) {
    redirect("/admin");
  }

  if (!user) {
    redirect("/admin/login");
  }

  const { data: adminRecord } = await supabase
    .from("admin_users")
    .select("id, email")
    .eq("id", user.id)
    .maybeSingle();

  if (!adminRecord) {
    redirect("/admin/login?error=unauthorized");
  }

  return (
    <AdminShell adminEmail={adminRecord.email ?? user.email ?? "—"}>
      {children}
    </AdminShell>
  );
}
