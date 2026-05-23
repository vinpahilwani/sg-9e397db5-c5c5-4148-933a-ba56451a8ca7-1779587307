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
    // Get ALL profiles first
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, email, mobile_number, created_at")
      .order("created_at", { ascending: false });
      
    if (profilesError) throw profilesError;

    // Get all licenses
    const { data: licenses } = await supabase
      .from("licenses")
      .select("*")
      .order("created_at", { ascending: false });

    // Create user map from all profiles
    const userMap = new Map<string, UserWithLicenses>();
    
    (profiles || []).forEach(profile => {
      if (profile.email) {
        userMap.set(profile.email, {
          id: profile.id,
          email: profile.email,
          mobile_number: profile.mobile_number,
          created_at: profile.created_at,
          licenses: [],
          active_tools: [],
          has_active_license: false,
        });
      }
    });

    // Add licenses to users
    (licenses || []).forEach((license) => {
      if (userMap.has(license.email)) {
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
      }
    });

    // Return all users sorted by most recent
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