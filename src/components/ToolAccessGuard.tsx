import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle } from "lucide-react";
import type { AllowedTool } from "@/types";

interface ToolAccessGuardProps {
  requiredTool: AllowedTool;
  children: React.ReactNode;
}

export function ToolAccessGuard({ requiredTool, children }: ToolAccessGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user && !user.allowed_tools.includes(requiredTool) && !user.allowed_tools.includes("all")) {
      const timer = setTimeout(() => {
        router.push("/dashboard");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [user, requiredTool, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const hasAccess = user.allowed_tools.includes(requiredTool) || user.allowed_tools.includes("all");

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Access not included in your license. Upgrade via Gumroad to access this tool.
            </AlertDescription>
          </Alert>
          <p className="text-sm text-muted-foreground text-center mb-4">
            Redirecting to dashboard in 3 seconds...
          </p>
          <Button 
            className="w-full" 
            variant="outline"
            onClick={() => router.push("/dashboard")}
          >
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}