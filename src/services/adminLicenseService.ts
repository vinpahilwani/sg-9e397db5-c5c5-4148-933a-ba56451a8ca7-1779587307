import { supabase } from "@/lib/supabase";
import type { License } from "@/types";

/**
 * Auto-generates a license key if not provided
 */
function generateLicenseKey(tools: string): string {
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  const toolsCode = tools.replace(/,/g, "-").toUpperCase();
  return `PGRT-${toolsCode}-${year}-${random}`;
}

/**
 * Fetches all licenses (admin only)
 */
export async function getAllLicenses(): Promise<License[]> {
  const { data, error } = await supabase
    .from("licenses")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching licenses:", error);
    return [];
  }

  return data as License[];
}

/**
 * Fetches licenses filtered by email or status
 */
export async function getLicensesByFilter(email?: string, status?: string): Promise<License[]> {
  let query = supabase
    .from("licenses")
    .select("*")
    .order("created_at", { ascending: false });

  if (email) {
    query = query.ilike("email", `%${email}%`);
  }

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Error fetching licenses:", error);
    return [];
  }

  return data as License[];
}

/**
 * Creates a new license
 */
export async function createLicense(
  licenseData: Omit<License, "id" | "created_at" | "license_key"> & { license_key?: string }
): Promise<License | null> {
  const licenseKey = licenseData.license_key || generateLicenseKey(licenseData.tools);

  const { data, error } = await supabase
    .from("licenses")
    .insert([{
      ...licenseData,
      license_key: licenseKey,
    }])
    .select()
    .single();

  if (error) {
    console.error("Error creating license:", error);
    return null;
  }

  return data as License;
}

/**
 * Updates an existing license
 */
export async function updateLicense(id: string, updates: Partial<License>): Promise<License | null> {
  const { data, error } = await supabase
    .from("licenses")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating license:", error);
    return null;
  }

  return data as License;
}

/**
 * Deletes a license
 */
export async function deleteLicense(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("licenses")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting license:", error);
    return false;
  }

  return true;
}