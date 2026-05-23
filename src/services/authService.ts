import { supabase } from "@/lib/supabase";

interface SignUpData {
  email: string;
  password: string;
  mobile?: string;
}

interface AuthResponse {
  error?: { message: string };
  data?: any;
}

export const authService = {
  async signUp({ email, password, mobile }: SignUpData): Promise<AuthResponse> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { mobile_number: mobile }
      }
    });

    if (error) return { error };

    if (data.user) {
      await supabase.from("profiles").insert({
        id: data.user.id,
        email: data.user.email,
        mobile_number: mobile,
      });
    }

    return { data };
  },

  async signIn(email: string, password: string): Promise<AuthResponse> {
    return await supabase.auth.signInWithPassword({ email, password });
  },

  async signOut(): Promise<AuthResponse> {
    return await supabase.auth.signOut();
  },

  async resetPassword(email: string): Promise<AuthResponse> {
    return await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
  },

  async getSession() {
    return await supabase.auth.getSession();
  },

  async getUser() {
    return await supabase.auth.getUser();
  },
};