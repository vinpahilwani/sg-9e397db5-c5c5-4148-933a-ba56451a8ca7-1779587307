import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut, LayoutDashboard, Shield } from "lucide-react";

export function Navigation() {
  const { user, signOut, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <span className="text-xl font-bold text-primary">PGRT Tools Portal</span>
        </Link>
        
        <nav className="flex items-center gap-6">
          <Link href="/for-ca" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            For CAs
          </Link>
          <Link href="/for-hospitals" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            For Hospitals
          </Link>
          <Link href="/for-hotels" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            For Hotels
          </Link>
          <Link href="/for-nri" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            For NRIs
          </Link>
          
          <div className="flex items-center gap-2 border-l pl-6">
            {user ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm">
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    Dashboard
                  </Button>
                </Link>
                {isAdmin && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm">
                      <Shield className="h-4 w-4 mr-2" />
                      Admin
                    </Button>
                  </Link>
                )}
                <Button variant="ghost" size="sm" onClick={() => signOut()}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}