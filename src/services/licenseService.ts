import { supabase } from "@/lib/supabase";
import type { License, AllowedTool } from "@/types";

/**
 * Fetches active licenses for a user and builds allowed_tools array
 */
export async function getUserAllowedTools(userEmail: string): Promise<AllowedTool[]> {
  const { data: licenses, error } = await supabase
    .from("licenses")
    .select("*")
    .eq("email", userEmail)
    .eq("status", "active")
    .gte("valid_till", new Date().toISOString());

  if (error) {
    console.error("Error fetching licenses:", error);
    return [];
  }

  if (!licenses || licenses.length === 0) {
    return [];
  }

  // Build union of all tool codes from active licenses
  const toolSet = new Set<AllowedTool>();
  
  licenses.forEach((license: License) => {
    const toolCodes = license.tools.split(",").map(t => t.trim()) as AllowedTool[];
    toolCodes.forEach(code => toolSet.add(code));
  });

  return Array.from(toolSet);
}

/**
 * Checks if user has access to a specific tool
 */
export function hasToolAccess(allowedTools: AllowedTool[], requiredTool: AllowedTool): boolean {
  return allowedTools.includes(requiredTool);
}