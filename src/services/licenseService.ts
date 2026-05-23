import { supabase } from "@/lib/supabase";

export async function getUserAllowedTools(email: string): Promise<string[]> {
  // Query active subscriptions for this user via email lookup
  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (!profile) return [];

  const { data, error } = await supabase
    .from("subscriptions")
    .select(`
      tool_id,
      tools!inner(code)
    `)
    .eq("user_id", profile.id)
    .eq("is_active", true)
    .gte("valid_till", new Date().toISOString());

  if (error) {
    console.error("Error fetching allowed tools:", error);
    return [];
  }

  if (!data || data.length === 0) return [];

  // Extract unique tool codes
  const toolCodes = data
    .map((sub: any) => sub.tools?.code)
    .filter(Boolean);

  return [...new Set(toolCodes)];
}

export async function validateLicenseKey(licenseKey: string): Promise<boolean> {
  const { data } = await supabase
    .from("licenses")
    .select("id")
    .eq("license_key", licenseKey)
    .eq("status", "active")
    .gte("valid_till", new Date().toISOString())
    .maybeSingle();

  return !!data;
}