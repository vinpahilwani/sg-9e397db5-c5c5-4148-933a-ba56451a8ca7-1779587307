import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getUserAllowedTools } from "@/services/licenseService";
import { checkIsAdmin } from "@/services/adminService";
import type { User, AuthContextType } from "@/types";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const refreshUser = async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    if (authUser?.email) {
      const allowed_tools = await getUserAllowedTools(authUser.email);
      const adminStatus = await checkIsAdmin(authUser.email);
      
      setUser({
        id: authUser.id,
        email: authUser.email,
        allowed_tools,
      });
      setIsAdmin(adminStatus);
    } else {
      setUser(null);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.email) {
        Promise.all([
          getUserAllowedTools(session.user.email),
          checkIsAdmin(session.user.email)
        ]).then(([allowed_tools, adminStatus]) => {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            allowed_tools,
          });
          setIsAdmin(adminStatus);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user?.email) {
        Promise.all([
          getUserAllowedTools(session.user.email),
          checkIsAdmin(session.user.email)
        ]).then(([allowed_tools, adminStatus]) => {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            allowed_tools,
          });
          setIsAdmin(adminStatus);
        });
      } else {
        setUser(null);
        setIsAdmin(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) throw error;

    // Auto-admin: if admin_users table is empty, make this user the first admin
    try {
      const { data: existingAdmins } = await supabase
        .from("admin_users")
        .select("email")
        .limit(1);

      if (!existingAdmins || existingAdmins.length === 0) {
        // First user - make them admin
        await supabase
          .from("admin_users")
          .insert({ email });
      }
    } catch (err) {
      console.error("Auto-admin check failed:", err);
    }

    await refreshUser();
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    // Auto-admin: if admin_users table is empty, make this user the first admin (retroactive)
    try {
      const { data: existingAdmins } = await supabase
        .from("admin_users")
        .select("email")
        .limit(1);

      if (!existingAdmins || existingAdmins.length === 0) {
        // First user - make them admin
        await supabase
          .from("admin_users")
          .insert({ email });
      }
    } catch (err) {
      console.error("Auto-admin check failed:", err);
    }

    await refreshUser();
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, refreshUser, isAdmin }}>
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