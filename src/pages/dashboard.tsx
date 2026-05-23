import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { SEO } from "@/components/SEO";
import { Navigation } from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Loader2, Calculator, FileText, Building2, Hotel, Plane, Info, Users, Receipt, LogOut, AlertCircle, Globe, Clock } from "lucide-react";
import { getUserSubscriptions, type ToolSubscription } from "@/services/subscriptionService";

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const [subscriptions, setSubscriptions] = useState<ToolSubscription[]>([]);
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      loadSubscriptions();
    }
  }, [user]);

  const loadSubscriptions = async () => {
    if (!user) return;
    setLoadingSubscriptions(true);
    const subs = await getUserSubscriptions(user.id);
    setSubscriptions(subs);
    setLoadingSubscriptions(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  const activeSubscriptions = subscriptions.filter(s => !s.is_expired);
  const expiredSubscriptions = subscriptions.filter(s => s.is_expired);

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  const formatExpiryDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getDaysRemaining = (dateStr: string) => {
    const expiry = new Date(dateStr);
    const now = new Date();
    const diff = expiry.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  const getCategoryIcon = (category: string) => {
    switch(category) {
      case 'ca': return <FileText className="h-8 w-8 text-primary" />;
      case 'hospital': return <Building2 className="h-8 w-8 text-primary" />;
      case 'hotel': return <Hotel className="h-8 w-8 text-primary" />;
      case 'nri': return <Users className="h-8 w-8 text-primary" />;
      default: return <Info className="h-8 w-8 text-primary" />;
    }
  };

  const getToolHref = (category: string, toolName: string) => {
    // Free tools have specific routes
    if (toolName.toLowerCase().includes('gst')) return '/tools/free-gst';
    if (toolName.toLowerCase().includes('tds')) return '/tools/free-tds';
    
    // Category-based tools
    return `/tools/${category}`;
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

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Active Subscriptions Section */}
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-2">Your Tools</h2>
              <p className="text-muted-foreground">Active tool subscriptions with expiry dates</p>
            </div>

            {loadingSubscriptions ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : activeSubscriptions.length === 0 ? (
              <>
                <Alert className="mb-6">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    You currently have no active tool subscriptions. Browse our category pages to subscribe to professional tools via UPI payment.
                    <div className="mt-4 flex gap-3 flex-wrap">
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
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">
                      No active subscriptions. Subscribe to tools to see them here.
                    </p>
                  </CardContent>
                </Card>
              </>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeSubscriptions.map((sub) => {
                  const daysRemaining = getDaysRemaining(sub.valid_till);
                  const isExpiringSoon = daysRemaining <= 30;
                  
                  return (
                    <Card 
                      key={sub.id}
                      className="border-border hover:border-primary transition-colors cursor-pointer group"
                      onClick={() => router.push(getToolHref(sub.tool_category, sub.tool_name))}
                    >
                      <CardHeader>
                        <div className="flex justify-between items-start mb-3">
                          <div className="group-hover:scale-110 transition-transform">
                            {getCategoryIcon(sub.tool_category)}
                          </div>
                          <Badge variant={sub.tool_price === 0 ? "secondary" : "default"}>
                            {sub.tool_price === 0 ? "Free" : `₹${sub.tool_price}`}
                          </Badge>
                        </div>
                        <CardTitle className="text-lg">{sub.tool_name}</CardTitle>
                        <CardDescription className="capitalize">{sub.tool_category} Tool</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className={isExpiringSoon ? "text-orange-600 font-medium" : "text-muted-foreground"}>
                            {isExpiringSoon 
                              ? `Expires in ${daysRemaining} days` 
                              : `Valid till ${formatExpiryDate(sub.valid_till)}`}
                          </span>
                        </div>
                        <Button className="w-full" variant="default">
                          Access Tool
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          {/* Expired Subscriptions */}
          {expiredSubscriptions.length > 0 && (
            <section>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-foreground mb-2">Expired Subscriptions</h2>
                <p className="text-sm text-muted-foreground">Renew to regain access</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {expiredSubscriptions.map((sub) => (
                  <Card 
                    key={sub.id}
                    className="border-border opacity-60"
                  >
                    <CardHeader>
                      <div className="flex justify-between items-start mb-3">
                        <div className="opacity-50">
                          {getCategoryIcon(sub.tool_category)}
                        </div>
                        <Badge variant="outline">Expired</Badge>
                      </div>
                      <CardTitle className="text-lg">{sub.tool_name}</CardTitle>
                      <CardDescription className="capitalize">{sub.tool_category} Tool</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="text-sm text-muted-foreground">
                        Expired: {formatExpiryDate(sub.valid_till)}
                      </div>
                      <Button className="w-full" variant="outline" size="sm">
                        Renew Subscription
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </>
  );
}