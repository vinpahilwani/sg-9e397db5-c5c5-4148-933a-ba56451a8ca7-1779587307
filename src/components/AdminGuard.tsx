import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";
import { Loader2 } from "lucide-react";

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait for auth to finish loading
    if (loading) return;

    console.log("AdminGuard check:", { user: !!user, isAdmin, loading });

    // Only redirect if we're certain they're not admin
    // Give admin status time to load (it loads async after login)
    if (!loading && !isAdmin && user) {
      // Wait a bit for admin status to load
      const timer = setTimeout(() => {
        console.log("AdminGuard timeout - redirecting to dashboard");
        router.push("/dashboard");
      }, 2000); // 2 second grace period for admin status to load

      return () => clearTimeout(timer);
    }
  }, [user, isAdmin, loading, router]);

  // Show loading while auth is loading OR while we wait for admin status
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // If not logged in, redirect to login
  if (!user) {
    useEffect(() => {
      router.push("/login");
    }, []);
    return null;
  }

  // If admin status is confirmed, show content
  if (isAdmin) {
    return <>{children}</>;
  }

  // Show loading while waiting for admin status to load
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Verifying admin access...</p>
      </div>
    </div>
  );
}