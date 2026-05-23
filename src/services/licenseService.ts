import { supabase } from "@/lib/supabase";

export async function getUserAllowedTools(email: string): Promise<string[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("subscriptions")
    .select("tool_id, tools!inner(code)")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .gte("valid_till", new Date().toISOString());

  if (!data) return [];

  return [...new Set(data.map((sub: any) => sub.tools?.code).filter(Boolean))];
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