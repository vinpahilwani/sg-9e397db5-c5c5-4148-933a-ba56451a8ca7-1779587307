import { supabase } from "@/lib/supabase";

export async function getUserAllowedTools(email: string): Promise<string[]> {
  // First get the user's profile ID
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (profileError || !profile) {
    return [];
  }

  // Then query their active subscriptions
  const now = new Date().toISOString();
  const { data: subscriptions, error } = await supabase
    .from("subscriptions")
    .select(`
      tool_id,
      tools (
        code
      )
    `)
    .eq("user_id", profile.id)
    .eq("is_active", true)
    .gte("valid_till", now);

  if (error || !subscriptions) {
    return [];
  }

  const toolCodes = subscriptions
    .map((sub: any) => sub.tools?.code)
    .filter((code): code is string => Boolean(code));

  return [...new Set(toolCodes)];
}

export async function checkToolAccess(email: string, toolCode: string): Promise<boolean> {
  const now = new Date().toISOString();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", email)
    .single();

  if (!profile) return false;

  const { data } = await supabase
    .from("subscriptions")
    .select(`
      id,
      tools (
        code
      )
    `)
    .eq("user_id", profile.id)
    .eq("is_active", true)
    .gte("valid_till", now)
    .maybeSingle();

  return !!data;
}