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
      // Set user immediately with basic info
      setUser({
        id: authUser.id,
        email: authUser.email,
        allowed_tools: [],
      });
      
      // Load tools and admin status in background
      getUserAllowedTools(authUser.email)
        .then(tools => {
          setUser(prev => prev ? { ...prev, allowed_tools: tools as AllowedTool[] } : null);
        })
        .catch(err => console.error("Error loading tools:", err));
      
      checkIsAdmin(authUser.id)
        .then(setIsAdmin)
        .catch(err => console.error("Error checking admin:", err));
    } else {
      setUser(null);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user?.email) {
        // Set user immediately
        setUser({
          id: session.user.id,
          email: session.user.email,
          allowed_tools: [],
        });
        
        // Load tools and admin status in background (non-blocking)
        getUserAllowedTools(session.user.email)
          .then(tools => {
            setUser(prev => prev ? { ...prev, allowed_tools: tools as AllowedTool[] } : null);
          })
          .catch(err => console.error("Error loading tools:", err));
        
        checkIsAdmin(session.user.id)
          .then(adminStatus => {
            console.log("Admin status loaded:", adminStatus, "for user:", session.user.email);
            setIsAdmin(adminStatus);
          })
          .catch(err => console.error("Error checking admin:", err));
      }
      setLoading(false);
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user?.email) {
        // Set user immediately
        setUser({
          id: session.user.id,
          email: session.user.email,
          allowed_tools: [],
        });
        
        // Load tools and admin status in background
        getUserAllowedTools(session.user.email)
          .then(tools => {
            setUser(prev => prev ? { ...prev, allowed_tools: tools as AllowedTool[] } : null);
          })
          .catch(err => console.error("Error loading tools:", err));
        
        checkIsAdmin(session.user.id)
          .then(adminStatus => {
            console.log("Admin status loaded on auth change:", adminStatus, "for user:", session.user.email);
            setIsAdmin(adminStatus);
          })
          .catch(err => console.error("Error checking admin:", err));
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
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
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