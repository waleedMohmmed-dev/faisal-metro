"use server";

import { createSSRClient } from "@/lib/supabase/ssr";
import { redirect } from "next/navigation";

export async function logoutAction() {
  const supabase = await createSSRClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}