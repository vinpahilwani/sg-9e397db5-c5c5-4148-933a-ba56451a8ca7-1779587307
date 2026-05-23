import { useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { SEO } from "@/components/SEO";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Calculator, FileText, Building2, Hotel, Plane, Info, Users, Receipt, LogOut, AlertCircle, Globe } from "lucide-react";
import type { AllowedTool } from "@/types";
import { FREE_TOOLS } from "@/types";

interface ToolCardData {
  id: AllowedTool | string;
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
}

const licensedToolCards: ToolCardData[] = [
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
];

const freeToolCards: ToolCardData[] = [
  {
    id: "free_gst_calc",
    title: "GST Calculator",
    description: "Free GST calculation tool",
    icon: <Calculator className="h-10 w-10 text-secondary" />,
    href: "/tools/free-gst",
  },
  {
    id: "free_tds_checker",
    title: "TDS Checker",
    description: "Free TDS verification tool",
    icon: <Receipt className="h-10 w-10 text-secondary" />,
    href: "/tools/free-tds",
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
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const hasLicense = user.allowed_tools.length > 0;
  const availableTools = licensedToolCards.filter(tool => user.allowed_tools.includes(tool.id as AllowedTool));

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
      <Navigation />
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

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
          {/* Free Tools Section */}
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-2">Free Tools</h2>
              <p className="text-muted-foreground">Available to all registered users</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {freeToolCards.map((tool) => (
                <Card 
                  key={tool.id}
                  className="border-border hover:border-secondary transition-colors cursor-pointer group"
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
                    <Button className="w-full" variant="secondary">
                      Access Tool
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Licensed Tools Section */}
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-2">Licensed Tools</h2>
              <p className="text-muted-foreground">
                {hasLicense ? "Your active subscriptions" : "Purchase access to professional tools"}
              </p>
            </div>

            {!hasLicense && (
              <Alert className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  You currently have no active paid tools on this account. You can still use our free tools, 
                  or visit the category pages to purchase access via UPI payment.
                  <div className="mt-4 flex gap-3">
                    <Link href="/for-ca">
                      <Button variant="outline" size="sm">For CAs</Button>
                    </Link>
                    <Link href="/for-hospitals">
                      <Button variant="outline" size="sm">For Hospitals</Button>
                    </Link>
                    <Link href="/for-hotels">
                      <Button variant="outline" size="sm">For Hotels</Button>
                    </Link>
                    <Link href="/for-nri">
                      <Button variant="outline" size="sm">For NRIs</Button>
                    </Link>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {hasLicense && (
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
            )}

            {!hasLicense && (
              <Card className="border-dashed">
                <CardContent className="py-12 text-center">
                  <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">
                    No licensed tools available. Browse category pages to purchase.
                  </p>
                </CardContent>
              </Card>
            )}
          </section>
        </main>
      </div>
    </>
  );
}