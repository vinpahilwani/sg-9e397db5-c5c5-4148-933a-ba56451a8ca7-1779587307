import { supabase } from "@/lib/supabase";
import type { Product, Category } from "@/types";

/**
 * Fetches all active products for a category
 */
export async function getProductsByCategory(category: Category): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("category", category)
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Error fetching products:", error);
    return [];
  }

  return data as Product[];
}

/**
 * Fetches all products (admin only)
 */
export async function getAllProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("category", { ascending: true })
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Error fetching products:", error);
    return [];
  }

  return data as Product[];
}

/**
 * Creates a new product
 */
export async function createProduct(product: Omit<Product, "id" | "created_at">): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .insert([product])
    .select()
    .single();

  if (error) {
    console.error("Error creating product:", error);
    return null;
  }

  return data as Product;
}

/**
 * Updates a product
 */
export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating product:", error);
    return null;
  }

  return data as Product;
}

/**
 * Deletes a product
 */
export async function deleteProduct(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting product:", error);
    return false;
  }

  return true;
}