import { supabase } from "@/lib/supabase";

export interface OrganizationSettings {
  id: string;
  business_name: string;
  whatsapp_number: string | null;
  upi_id: string | null;
  qr_code_url: string | null;
  payment_instructions: string | null;
  support_email: string | null;
  organization_gst_number: string | null;
  updated_at: string;
  created_at: string;
}

export async function getSettings(): Promise<OrganizationSettings | null> {
  try {
    const { data, error } = await supabase
      .from("organization_settings")
      .select("*")
      .limit(1)
      .single();

    if (error) {
      console.error("Error fetching settings:", error);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Error fetching settings:", error);
    return null;
  }
}

export async function updateSettings(
  updates: Partial<Omit<OrganizationSettings, "id" | "created_at" | "updated_at">>
): Promise<boolean> {
  try {
    // Get the current settings ID
    const { data: current } = await supabase
      .from("organization_settings")
      .select("id")
      .limit(1)
      .single();

    if (!current) {
      console.error("No settings found to update");
      return false;
    }

    const { error } = await supabase
      .from("organization_settings")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", current.id);

    if (error) {
      console.error("Error updating settings:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error updating settings:", error);
    return false;
  }
}

export async function uploadQRCode(file: File): Promise<string | null> {
  try {
    const fileExt = file.name.split(".").pop();
    const fileName = `qr-code-${Date.now()}.${fileExt}`;
    const filePath = `qr-codes/${fileName}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from("public")
      .upload(filePath, file);

    if (uploadError) {
      console.error("Error uploading QR code:", uploadError);
      return null;
    }

    // Get public URL
    const { data } = supabase.storage
      .from("public")
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch (error) {
    console.error("Error uploading QR code:", error);
    return null;
  }
}