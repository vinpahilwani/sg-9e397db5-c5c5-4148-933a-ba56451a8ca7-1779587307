import { supabase } from "@/lib/supabase";
import type { License } from "@/types";

export interface UserWithLicenses {
  id?: string;
  email: string;
  mobile_number?: string;
  created_at: string;
  licenses: License[];
  active_tools: string[];
  has_active_license: boolean;
}

export async function getAllUsersWithLicenses(): Promise<UserWithLicenses[]> {
  try {
    // Get profiles to fetch mobile numbers
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, email, mobile_number");
      
    const profileMap = new Map<string, any>();
    if (profiles) {
      profiles.forEach(p => {
        if (p.email) {
          profileMap.set(p.email, p);
        }
      });
    }

    // Get all licenses
    const { data: licenses, error: licensesError } = await supabase
      .from("licenses")
      .select("*")
      .order("created_at", { ascending: false });

    if (licensesError) throw licensesError;

    // Group licenses by email
    const userMap = new Map<string, UserWithLicenses>();

    (licenses || []).forEach((license) => {
      if (!userMap.has(license.email)) {
        userMap.set(license.email, {
          id: profileMap.get(license.email)?.id,
          email: license.email,
          mobile_number: profileMap.get(license.email)?.mobile_number,
          created_at: license.created_at,
          licenses: [],
          active_tools: [],
          has_active_license: false,
        });
      }

      const user = userMap.get(license.email)!;
      user.licenses.push(license);

      // Check if license is active
      const isActive = license.status === "active" && 
                      new Date(license.valid_till) > new Date();
      
      if (isActive) {
        user.has_active_license = true;
        // Parse tools and add to active_tools
        const tools = typeof license.tools === "string" 
          ? license.tools.split(",").map(t => t.trim())
          : license.tools;
        
        tools.forEach(tool => {
          if (!user.active_tools.includes(tool)) {
            user.active_tools.push(tool);
          }
        });
      }
    });

    // Sort by most recent first
    return Array.from(userMap.values()).sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  } catch (error) {
    console.error("Error fetching users with licenses:", error);
    return [];
  }
}

export async function getUserLicenses(email: string): Promise<License[]> {
  try {
    const { data, error } = await supabase
      .from("licenses")
      .select("*")
      .eq("email", email)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching user licenses:", error);
    return [];
  }
}