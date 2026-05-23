import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { User, AuthContextType, AllowedTool } from "@/types";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchLicenseData = async (email: string): Promise<{ allowed_tools: AllowedTool[], license_expiry: string | null, license_key: string | null }> => {
    const { data, error } = await supabase
      .from("licenses")
      .select("*")
      .eq("email", email)
      .eq("status", "active")
      .gte("valid_till", new Date().toISOString())
      .single();

    if (error || !data) {
      return { allowed_tools: [], license_expiry: null, license_key: null };
    }

    return {
      allowed_tools: data.tools as AllowedTool[],
      license_expiry: data.valid_till,
      license_key: data.license_key,
    };
  };

  const refreshUser = async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    if (authUser) {
      const licenseData = await fetchLicenseData(authUser.email!);
      setUser({
        id: authUser.id,
        email: authUser.email!,
        ...licenseData,
      });
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchLicenseData(session.user.email!).then((licenseData) => {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            ...licenseData,
          });
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchLicenseData(session.user.email!).then((licenseData) => {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            ...licenseData,
          });
        });
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, licenseKey: string) => {
    const { data: licenseData, error: licenseError } = await supabase
      .from("licenses")
      .select("*")
      .eq("license_key", licenseKey)
      .eq("status", "active")
      .gte("valid_till", new Date().toISOString())
      .single();

    if (licenseError || !licenseData) {
      throw new Error("Invalid or expired license key");
    }

    if (licenseData.email !== email) {
      throw new Error("License key does not match the provided email");
    }

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) throw signUpError;

    await refreshUser();
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    await refreshUser();
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}