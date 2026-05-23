import { supabase } from "@/lib/supabase";

export interface ToolCatalog {
  id: string;
  code: string;
  name: string;
  description: string | null;
  price_excl_gst: number;
  is_active: boolean;
  created_at: string;
}

/**
 * Get all active tools from catalog (for buy-tools page)
 */
export async function getActiveToolsCatalog(): Promise<ToolCatalog[]> {
  try {
    const { data, error } = await supabase
      .from("tools_catalog")
      .select("*")
      .eq("is_active", true)
      .order("name");

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching tools catalog:", error);
    return [];
  }
}

/**
 * Get all tools catalog (admin view)
 */
export async function getAllToolsCatalog(): Promise<ToolCatalog[]> {
  try {
    const { data, error } = await supabase
      .from("tools_catalog")
      .select("*")
      .order("name");

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching all tools catalog:", error);
    return [];
  }
}

/**
 * Create a new tool in catalog
 */
export async function createToolCatalog(tool: Omit<ToolCatalog, "id" | "created_at">): Promise<ToolCatalog | null> {
  try {
    const { data, error } = await supabase
      .from("tools_catalog")
      .insert(tool)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error creating tool catalog:", error);
    return null;
  }
}

/**
 * Update a tool in catalog
 */
export async function updateToolCatalog(id: string, updates: Partial<ToolCatalog>): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("tools_catalog")
      .update(updates)
      .eq("id", id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error updating tool catalog:", error);
    return false;
  }
}

/**
 * Delete a tool from catalog
 */
export async function deleteToolCatalog(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("tools_catalog")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error deleting tool catalog:", error);
    return false;
  }
}