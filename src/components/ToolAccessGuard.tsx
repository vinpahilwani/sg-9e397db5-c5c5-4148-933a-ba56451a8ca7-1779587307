import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle } from "lucide-react";
import { hasToolSubscription } from "@/services/subscriptionService";

interface ToolAccessGuardProps {
  toolId: string;
  toolName: string;
  children: React.ReactNode;
}

export function ToolAccessGuard({ toolId, toolName, children }: ToolAccessGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [checkingAccess, setCheckingAccess] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user && toolId) {
      checkAccess();
    }
  }, [user, toolId]);

  const checkAccess = async () => {
    if (!user) return;
    setCheckingAccess(true);
    const access = await hasToolSubscription(user.id, toolId);
    setHasAccess(access);
    setCheckingAccess(false);

    if (!access) {
      const timer = setTimeout(() => {
        router.push("/dashboard");
      }, 3000);
      return () => clearTimeout(timer);
    }
  };

  if (loading || checkingAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (hasAccess === false) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You don't have an active subscription for "{toolName}". Purchase access to use this tool.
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