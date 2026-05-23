import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, FileText, Building2, Hotel, Users, Globe, LogOut, AlertCircle } from "lucide-react";
import type { AllowedTool } from "@/types";

interface ToolCardData {
  id: AllowedTool;
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
}

const toolCards: ToolCardData[] = [
  {
    id: "ca",
    title: "Chartered Accountants",
    description: "Professional accounting and audit tools",
    icon: <FileText className="h-12 w-12 text-primary" />,
    href: "/tools/ca",
  },
  {
    id: "hospital",
    title: "Hospitals",
    description: "Healthcare management and billing tools",
    icon: <Building2 className="h-12 w-12 text-primary" />,
    href: "/tools/hospital",
  },
  {
    id: "hotel",
    title: "Hotels",
    description: "Hospitality and guest management tools",
    icon: <Hotel className="h-12 w-12 text-primary" />,
    href: "/tools/hotel",
  },
  {
    id: "nri",
    title: "NRI Services",
    description: "Tools for Non-Resident Indians",
    icon: <Users className="h-12 w-12 text-primary" />,
    href: "/tools/nri",
  },
  {
    id: "all",
    title: "All Tools",
    description: "Full access to all professional tools",
    icon: <Globe className="h-12 w-12 text-primary" />,
    href: "/tools/all",
  },
];

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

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

  const hasExpiredLicense = user.allowed_tools.length === 0;
  const availableTools = user.allowed_tools.includes("all") 
    ? toolCards 
    : toolCards.filter(tool => tool.id === "all" || user.allowed_tools.includes(tool.id));

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  return (
    <>
      <SEO 
        title="Dashboard - PGRT Tools Portal"
        description="Access your professional tools"
      />
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-foreground">PGRT Tools Portal</h1>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {hasExpiredLicense ? (
            <Alert variant="destructive" className="mb-8">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Your license has expired or no valid license found. Please renew via Gumroad to continue accessing tools.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="mb-8">
              <Card className="border-secondary bg-secondary/5">
                <CardHeader>
                  <CardTitle className="text-secondary">Active License</CardTitle>
                  <CardDescription>
                    Your subscription is active and grants access to the following tools
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">License Key</p>
                      <p className="font-mono text-sm">{user.license_key || "N/A"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Valid Until</p>
                      <p className="font-semibold text-secondary">{formatDate(user.license_expiry)}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground mb-2">Allowed Tools</p>
                    <div className="flex flex-wrap gap-2">
                      {user.allowed_tools.map((tool) => (
                        <Badge key={tool} variant="secondary">
                          {tool.toUpperCase()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-3xl font-bold text-foreground mb-2">Your Tools</h2>
            <p className="text-muted-foreground">Select a tool to get started</p>
          </div>

          {availableTools.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableTools.map((tool) => (
                <Card 
                  key={tool.id}
                  className="border-border hover:border-primary transition-colors cursor-pointer group"
                  onClick={() => router.push(tool.href)}
                >
                  <CardHeader>
                    <div className="mb-4 group-hover:scale-110 transition-transform">
                      {tool.icon}
                    </div>
                    <CardTitle className="text-xl">{tool.title}</CardTitle>
                    <CardDescription>{tool.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full" variant="default">
                      Access Tool
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-border">
              <CardContent className="py-12 text-center">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Tools Available</h3>
                <p className="text-muted-foreground mb-6">
                  Your current license doesn&apos;t include access to any tools. Please contact support or upgrade your license.
                </p>
                <Button variant="outline" onClick={() => router.push("/instructions")}>
                  View Instructions
                </Button>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </>
  );
}