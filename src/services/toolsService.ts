import { supabase } from "@/lib/supabase";

export interface Tool {
  id: string;
  code: string;
  name: string;
  description: string | null;
  category?: string;
  is_free: boolean;
  is_active: boolean;
  route: string;
  display_order?: number;
  created_at: string;
  html_file_url?: string | null;
  categories?: string[];
  price?: number;
}

/**
 * Fetch all tools (admin view)
 */
export async function getAllTools(): Promise<Tool[]> {
  const { data, error } = await supabase
    .from("tools")
    .select("*")
    .order("name");

  if (error) {
    console.error("Error loading tools:", error);
    return [];
  }
  return data || [];
}

/**
 * Fetch active tools only (user view)
 */
export async function getActiveTools(): Promise<Tool[]> {
  const { data, error } = await supabase
    .from("tools")
    .select("*")
    .eq("is_active", true)
    .order("category", { ascending: true })
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Error fetching active tools:", error);
    return [];
  }

  return data || [];
}

/**
 * Get tools by category
 */
export async function getToolsByCategory(category: string): Promise<Tool[]> {
  const { data, error } = await supabase
    .from("tools")
    .select("*")
    .eq("category", category)
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Error fetching tools by category:", error);
    return [];
  }

  return data || [];
}

/**
 * Create a new tool
 */
export async function createTool(tool: Omit<Tool, "id" | "created_at">): Promise<Tool | null> {
  const { data, error } = await supabase
    .from("tools")
    .insert(tool)
    .select()
    .single();

  if (error) {
    console.error("Error creating tool:", error);
    return null;
  }

  return data;
}

/**
 * Update an existing tool
 */
export async function updateTool(id: string, updates: Partial<Tool>): Promise<boolean> {
  const { error } = await supabase
    .from("tools")
    .update(updates)
    .eq("id", id);

  if (error) {
    console.error("Error updating tool:", error);
    return false;
  }

  return true;
}

/**
 * Delete a tool
 */
export async function deleteTool(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("tools")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error deleting tool:", error);
    return false;
  }
}

export async function getActiveFreeTools(): Promise<Tool[]> {
  const { data, error } = await supabase
    .from("tools")
    .select("*")
    .eq("is_active", true)
    .eq("is_free", true)
    .order("name");

  if (error) {
    console.error("Error loading free tools:", error);
    return [];
  }
  return data || [];
}

export async function uploadToolHTML(file: File, toolCode: string): Promise<string | null> {
  try {
    const fileExt = file.name.split(".").pop();
    const fileName = `${toolCode}-${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { data, error } = await supabase.storage
      .from("tool-files")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: true,
      });

    if (error) throw error;

    const { data: urlData } = supabase.storage
      .from("tool-files")
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  } catch (error) {
    console.error("Error uploading HTML file:", error);
    return null;
  }
}