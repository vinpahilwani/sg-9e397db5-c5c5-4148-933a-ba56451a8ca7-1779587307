export type AllowedTool = "ca" | "hospital" | "hotel" | "nri" | "all";

export interface License {
  id: string;
  email: string;
  license_key: string;
  tools: AllowedTool[];
  valid_till: string;
  status: "active" | "revoked";
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  allowed_tools: AllowedTool[];
  license_expiry: string | null;
  license_key: string | null;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, licenseKey: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}