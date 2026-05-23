import { supabase } from "@/lib/supabase";

export async function checkIsAdmin(userId: string): Promise<boolean> {
  try {
    // Direct query - simpler and more reliable
    const { data, error } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      console.error("Admin check error:", error);
      return false;
    }

    const isAdmin = !!data;
    console.log("checkIsAdmin result:", { userId, isAdmin, data });
    return isAdmin;
  } catch (err) {
    console.error("Admin check exception:", err);
    return false;
  }
}