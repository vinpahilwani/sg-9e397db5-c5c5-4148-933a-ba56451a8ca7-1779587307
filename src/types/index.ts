export type AllowedTool = "ca" | "hospital" | "hotel" | "nri" | "all";
export type Category = "ca" | "hospital" | "hotel" | "nri";

// Free tools available to all logged-in users
export const FREE_TOOLS = ["free_gst_calc", "free_tds_checker", "free_itr_helper"] as const;
export type FreeTool = typeof FREE_TOOLS[number];

export interface License {
  id: string;
  email: string;
  license_key: string;
  tools: string; // comma-separated
  valid_till: string;
  status: "active" | "revoked";
  created_at: string;
}

export interface Product {
  id: string;
  category: Category;
  title: string;
  slug: string;
  description: string;
  tools: string; // comma-separated
  gumroad_url: string;
  price_label: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

export interface AdminUser {
  user_id: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  allowed_tools: AllowedTool[]; // built from active licenses
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, mobile?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAdmin: boolean;
}