import { supabase } from "@/lib/supabase";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface ToolCategory {
  tool_id: string;
  category_id: string;
}

/**
 * Fetch all categories
 */
export async function getAllCategories(): Promise<Category[]> {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

/**
 * Create a new category
 */
export async function createCategory(category: Partial<Category>): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("categories")
      .insert([category]);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error creating category:", error);
    return false;
  }
}

/**
 * Update an existing category
 */
export async function updateCategory(id: string, updates: Partial<Category>): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("categories")
      .update(updates)
      .eq("id", id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error updating category:", error);
    return false;
  }
}

/**
 * Delete a category
 */
export async function deleteCategory(id: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error deleting category:", error);
    return false;
  }
}

/**
 * Get categories for a specific tool
 */
export async function getToolCategories(toolId: string): Promise<string[]> {
  try {
    const { data, error } = await supabase
      .from("tool_categories")
      .select("category_id")
      .eq("tool_id", toolId);

    if (error) throw error;
    return (data || []).map(tc => tc.category_id);
  } catch (error) {
    console.error("Error fetching tool categories:", error);
    return [];
  }
}

/**
 * Set categories for a tool (replaces all existing)
 */
export async function setToolCategories(toolId: string, categoryIds: string[]): Promise<boolean> {
  try {
    // Delete existing associations
    await supabase
      .from("tool_categories")
      .delete()
      .eq("tool_id", toolId);

    // Insert new associations
    if (categoryIds.length > 0) {
      const insertData = categoryIds.map(categoryId => ({
        tool_id: toolId,
        category_id: categoryId,
      }));

      const { error } = await supabase
        .from("tool_categories")
        .insert(insertData);

      if (error) throw error;
    }

    return true;
  } catch (error) {
    console.error("Error setting tool categories:", error);
    return false;
  }
}