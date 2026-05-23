import { supabase } from "@/lib/supabase";

export interface PublicTool {
  id: string;
  code: string;
  name: string;
  description: string | null;
  price: number;
  is_free: boolean;
  route: string;
  categories: Array<{ id: string; name: string; slug: string }>;
}

/**
 * Get all active tools with their categories for public browsing
 */
export async function getPublicTools(): Promise<PublicTool[]> {
  const { data: tools, error: toolsError } = await supabase
    .from("tools")
    .select(`
      id,
      code,
      name,
      description,
      price,
      is_free,
      route
    `)
    .eq("is_active", true)
    .order("price", { ascending: true });

  if (toolsError) {
    console.error("Error fetching public tools:", toolsError);
    return [];
  }

  if (!tools) return [];

  // Fetch categories for each tool
  const toolsWithCategories = await Promise.all(
    tools.map(async (tool) => {
      const { data: categoryLinks } = await supabase
        .from("tool_categories")
        .select(`
          categories (
            id,
            name,
            slug
          )
        `)
        .eq("tool_id", tool.id);

      const categories = categoryLinks
        ?.map((link: any) => link.categories)
        .filter(Boolean) || [];

      return {
        ...tool,
        categories,
      };
    })
  );

  return toolsWithCategories;
}

/**
 * Get active tools for a specific category slug
 */
export async function getPublicToolsByCategory(categorySlug: string): Promise<PublicTool[]> {
  const allTools = await getPublicTools();
  return allTools.filter(tool => 
    tool.categories.some(cat => cat.slug === categorySlug)
  );
}