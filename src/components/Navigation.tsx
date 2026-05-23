import { memo } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

export const Navigation = memo(function Navigation() {
  const { user, isAdmin } = useAuth();
  const router = useRouter();

  return (
    <nav className="bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="text-xl font-bold text-foreground hover:text-primary transition-colors">
            PGRT Tools
          </Link>
          
          <div className="flex items-center gap-4">
            {user ? (
              <>
                {isAdmin && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push("/admin")}
                  >
                    Admin
                  </Button>
                )}
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => router.push("/dashboard")}
                >
                  Dashboard
                </Button>
              </>
            ) : (
              <>
                <Link href="/instructions">
                  <Button variant="ghost" size="sm">
                    Instructions
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="default" size="sm">
                    Sign In
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
});