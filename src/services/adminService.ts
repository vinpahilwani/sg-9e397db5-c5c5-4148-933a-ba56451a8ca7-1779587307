import { supabase } from "@/lib/supabase";

/**
 * Checks if a user email is in the admin_users table
 */
export async function checkIsAdmin(userEmail: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("admin_users")
    .select("email")
    .eq("email", userEmail)
    .maybeSingle();

  if (error) {
    console.error("Error checking admin status:", error);
    return false;
  }

  return !!data;
}