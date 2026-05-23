import { createContext, useContext, useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { getUserAllowedTools } from "@/services/licenseService";
import { checkIsAdmin } from "@/services/adminService";
import type { User, AuthContextType, AllowedTool } from "@/types";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const refreshUser = async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    
    if (authUser?.email) {
      try {
        const [allowed_tools, adminStatus] = await Promise.all([
          getUserAllowedTools(authUser.email).catch(() => []),
          checkIsAdmin(authUser.id).catch(() => false)
        ]);
        
        setUser({
          id: authUser.id,
          email: authUser.email,
          allowed_tools: allowed_tools as AllowedTool[],
        });
        setIsAdmin(adminStatus);
      } catch (error) {
        console.error("Error fetching user details:", error);
        // Still set user even if we can't get tools/admin status
        setUser({
          id: authUser.id,
          email: authUser.email,
          allowed_tools: [],
        });
        setIsAdmin(false);
      }
    } else {
      setUser(null);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user?.email) {
        try {
          const [allowed_tools, adminStatus] = await Promise.all([
            getUserAllowedTools(session.user.email).catch(() => []),
            checkIsAdmin(session.user.id).catch(() => false)
          ]);
          
          setUser({
            id: session.user.id,
            email: session.user.email,
            allowed_tools: allowed_tools as AllowedTool[],
          });
          setIsAdmin(adminStatus);
        } catch (error) {
          console.error("Error during auth initialization:", error);
          // Still set user even if we can't get tools/admin status
          setUser({
            id: session.user.id,
            email: session.user.email,
            allowed_tools: [],
          });
          setIsAdmin(false);
        }
      }
      setLoading(false);
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user?.email) {
        try {
          const [allowed_tools, adminStatus] = await Promise.all([
            getUserAllowedTools(session.user.email).catch(() => []),
            checkIsAdmin(session.user.id).catch(() => false)
          ]);
          
          setUser({
            id: session.user.id,
            email: session.user.email,
            allowed_tools: allowed_tools as AllowedTool[],
          });
          setIsAdmin(adminStatus);
        } catch (error) {
          console.error("Error during auth state change:", error);
          // Still set user even if we can't get tools/admin status
          setUser({
            id: session.user.id,
            email: session.user.email,
            allowed_tools: [],
          });
          setIsAdmin(false);
        }
      } else {
        setUser(null);
        setIsAdmin(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, mobile?: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { mobile_number: mobile }
      }
    });

    if (error) throw error;
    // Don't wait for refreshUser - let auth state change handle it
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    // Don't wait for refreshUser - let auth state change handle it
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setIsAdmin(false);
  };

  const value = useMemo(
    () => ({ user, loading, signUp, signIn, signOut, refreshUser, isAdmin }),
    [user, loading, isAdmin]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}