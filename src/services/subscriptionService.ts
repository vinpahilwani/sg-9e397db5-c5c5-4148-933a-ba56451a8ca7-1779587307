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

/**
 * Fetches all active subscriptions for a user with tool details
 */
export async function getUserSubscriptions(userId: string): Promise<ToolSubscription[]> {
  console.log("Fetching subscriptions for user:", userId);
  
  const { data, error } = await supabase
    .from("subscriptions")
    .select(`
      id,
      tool_id,
      valid_from,
      valid_till,
      is_active,
      tools (
        name,
        category,
        price
      )
    `)
    .eq("user_id", userId)
    .order("valid_till", { ascending: false });

  console.log("Subscription query result:", { data, error });

  if (error) {
    console.error("Error fetching subscriptions:", error);
    return [];
  }

  if (!data) {
    console.log("No subscription data returned");
    return [];
  }

  const now = new Date();
  
  const subscriptions = data
    .filter((sub: any) => sub.tools) // Only include if tools joined successfully
    .map((sub: any) => ({
      id: sub.id,
      tool_id: sub.tool_id,
      tool_name: sub.tools.name,
      tool_category: sub.tools.category || 'ca', // Fallback to 'ca' if category is null
      tool_price: sub.tools.price,
      valid_from: sub.valid_from,
      valid_till: sub.valid_till,
      is_active: sub.is_active,
      is_expired: new Date(sub.valid_till) < now,
    }));

  console.log("Processed subscriptions:", subscriptions);
  return subscriptions;
}

/**
 * Checks if user has active subscription to a specific tool
 */
export async function hasToolSubscription(userId: string, toolId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("subscriptions")
    .select("id")
    .eq("user_id", userId)
    .eq("tool_id", toolId)
    .eq("is_active", true)
    .gte("valid_till", new Date().toISOString())
    .single();

  if (error) {
    console.error("Error checking tool subscription:", error);
    return false;
  }

  return !!data;
}

/**
 * Creates a subscription for a user (used after payment or for free tools)
 */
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
    console.error("Error creating subscription:", error);
    return { success: false, error: error.message };
  }

  return { success: true };
}