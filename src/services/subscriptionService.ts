import { supabase } from "@/lib/supabase";

export interface ToolSubscription {
  id: string;
  tool_id: string;
  tool_name: string;
  tool_category: string;
  tool_price: number;
  valid_from: string;
  valid_till: string;
  is_active: boolean;
  is_expired: boolean;
}

export async function getUserSubscriptions(userId: string): Promise<ToolSubscription[]> {
  const { data, error } = await supabase
    .from("subscriptions")
    .select(`
      id,
      tool_id,
      valid_from,
      valid_till,
      is_active,
      tools!inner (
        name,
        category,
        price
      )
    `)
    .eq("user_id", userId)
    .order("valid_till", { ascending: false });

  if (error || !data) {
    console.error("Error fetching subscriptions:", error);
    return [];
  }

  const now = new Date();
  
  return data
    .filter((sub: any) => sub.tools)
    .map((sub: any) => ({
      id: sub.id,
      tool_id: sub.tool_id,
      tool_name: sub.tools.name,
      tool_category: sub.tools.category || 'ca',
      tool_price: sub.tools.price,
      valid_from: sub.valid_from,
      valid_till: sub.valid_till,
      is_active: sub.is_active,
      is_expired: new Date(sub.valid_till) < now,
    }));
}

export async function hasToolSubscription(userId: string, toolId: string): Promise<boolean> {
  const { data } = await supabase
    .from("subscriptions")
    .select("id")
    .eq("user_id", userId)
    .eq("tool_id", toolId)
    .eq("is_active", true)
    .gte("valid_till", new Date().toISOString())
    .maybeSingle();

  return !!data;
}

export async function createSubscription(
  userId: string,
  toolId: string,
  validTill: string,
  licenseKey?: string
): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase
    .from("subscriptions")
    .insert({
      user_id: userId,
      tool_id: toolId,
      license_key: licenseKey,
      valid_till: validTill,
      is_active: true,
    });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}