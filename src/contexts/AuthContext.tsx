import { createContext, useContext, useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { getUserAllowedTools } from "@/services/licenseService";
import { checkIsAdmin } from "@/services/adminService";
import type { AllowedTool } from "@/types";

interface User {
  id: string;
  email: string;
  allowed_tools: AllowedTool[];
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, options?: any) => Promise<void>;
  signOut: () => Promise<void>;
  refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        console.log("Auth init - session:", !!session);
        
        if (session?.user?.email) {
          // Set user immediately
          setUser({
            id: session.user.id,
            email: session.user.email,
            allowed_tools: [],
          });
          
          // Check admin status immediately
          const adminStatus = await checkIsAdmin(session.user.id);
          console.log("Initial admin check:", adminStatus, "for", session.user.email);
          setIsAdmin(adminStatus);
          setAdminChecked(true);
          
          // Load tools in background
          try {
            const tools = await getUserAllowedTools(session.user.email);
            setUser(prev => prev ? { ...prev, allowed_tools: tools as AllowedTool[] } : null);
          } catch (err) {
            console.error("Error loading tools:", err);
          }
        } else {
          setUser(null);
          setIsAdmin(false);
          setAdminChecked(true);
        }
      } catch (err) {
        console.error("Auth initialization error:", err);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      console.log("Auth state change:", _event, !!session);
      
      if (session?.user?.email) {
        // Set user immediately
        setUser({
          id: session.user.id,
          email: session.user.email,
          allowed_tools: [],
        });
        
        // Check admin status immediately
        const adminStatus = await checkIsAdmin(session.user.id);
        console.log("Auth change admin check:", adminStatus, "for", session.user.email);
        setIsAdmin(adminStatus);
        setAdminChecked(true);
        
        // Load tools in background
        try {
          const tools = await getUserAllowedTools(session.user.email);
          setUser(prev => prev ? { ...prev, allowed_tools: tools as AllowedTool[] } : null);
        } catch (err) {
          console.error("Error loading tools:", err);
        }
      } else {
        setUser(null);
        setIsAdmin(false);
        setAdminChecked(true);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string, options?: any) => {
    const { error } = await supabase.auth.signUp({ email, password, options });
    if (error) throw error;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setAdminChecked(false);
  };

  const refetchUser = async () => {
    if (!user?.email) return;
    
    try {
      const tools = await getUserAllowedTools(user.email);
      setUser(prev => prev ? { ...prev, allowed_tools: tools as AllowedTool[] } : null);
      
      const adminStatus = await checkIsAdmin(user.id);
      console.log("Refetch admin status:", adminStatus);
      setIsAdmin(adminStatus);
    } catch (err) {
      console.error("Error refetching user:", err);
    }
  };

  const value = useMemo(
    () => ({ user, loading, isAdmin, signIn, signUp, signOut, refetchUser }),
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