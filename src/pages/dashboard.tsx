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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Calculator, FileText, Building2, Hotel, Plane, Info, Users, Receipt, LogOut, AlertCircle, Globe, Clock, CheckCircle, XCircle, Calendar, ExternalLink } from "lucide-react";
import { getUserSubscriptions, type ToolSubscription } from "@/services/subscriptionService";
import { getUserTransactions, type Transaction } from "@/services/transactionService";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("tools");
  const [subscriptions, setSubscriptions] = useState<ToolSubscription[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  
  // Profile form state
  const [profile, setProfile] = useState({
    mobile_number: "",
    gst_number: "",
    city: "",
    state: "",
  });
  const [profileForm, setProfileForm] = useState({
    mobile: "",
    city: "",
    state: "gujarat",
    gst_number: "",
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Validation function
  const validateGstNumber = (gst: string): boolean => {
    if (!gst) return true; // Optional field
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstRegex.test(gst);
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      loadSubscriptions();
      loadProfile();
    }
  }, [user]);

  const loadSubscriptions = async () => {
    if (!user) return;
    
    setLoadingSubscriptions(true);
    try {
      // Get user's active subscriptions with tool details from tools_catalog
      const { data: subs, error: subsError } = await supabase
        .from("subscriptions")
        .select(`
          id,
          tool_id,
          valid_from,
          valid_till,
          is_active,
          tools_catalog (
            id,
            name,
            code,
            category,
            description
          )
        `)
        .eq("user_id", user.id)
        .eq("is_active", true)
        .gte("valid_till", new Date().toISOString())
        .order("valid_from", { ascending: false });

      if (subsError) throw subsError;

      // Get all tools from tools table for matching
      const { data: toolsData, error: toolsError } = await supabase
        .from("tools")
        .select("*");

      if (toolsError) throw toolsError;

      // Match subscriptions with tools for access
      const validSubs = (subs || []).map((sub: any) => {
        const catalogTool = sub.tools_catalog;
        const accessTool = toolsData?.find((t: any) => t.code === catalogTool?.code);
        
        return {
          ...sub,
          tool_name: catalogTool?.name || "Unknown Tool",
          tool_code: catalogTool?.code || "",
          category: catalogTool?.category || "",
          description: catalogTool?.description || "",
          route: accessTool?.route || "",
          has_access: !!accessTool,
        };
      });

      setSubscriptions(validSubs);
      setActiveTools([...new Set(validSubs.map((s: any) => s.tool_code))]);
    } catch (err: any) {
      console.error("Error loading subscriptions:", err);
      toast({
        title: "Error",
        description: "Failed to load your tools",
        variant: "destructive",
      });
    } finally {
      setLoadingSubscriptions(false);
    }
  };

  const loadTransactions = async () => {
    if (!user) return;
    setLoadingTransactions(true);
    const result = await getUserTransactions();
    if (result.success && result.data) {
      setTransactions(result.data);
    }
    setLoadingTransactions(false);
  };

  const loadProfile = async () => {
    if (!user) return;
    setLoadingProfile(true);
    const { data } = await supabase
      .from("profiles")
      .select("mobile_number, gst_number, city, state")
      .eq("id", user.id)
      .single();
    
    if (data) {
      setProfile({
        mobile_number: data.mobile_number || "",
        gst_number: data.gst_number || "",
        city: data.city || "",
        state: data.state || "",
      });
    }
    setLoadingProfile(false);
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({
        mobile_number: profile.mobile_number,
        gst_number: profile.gst_number,
        city: profile.city,
        state: profile.state,
      })
      .eq("id", user.id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    }
  };

  const handleSaveProfile = async () => {
    // Validate GST number if provided
    if (profileForm.gst_number && !validateGstNumber(profileForm.gst_number)) {
      toast({
        title: "Invalid GST Number",
        description: "GST number must be in format: 22AAAAA0000A1Z5 (15 characters)",
        variant: "destructive",
      });
      return;
    }

    setIsSavingProfile(true);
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

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="tools" onClick={() => activeTab !== 'tools' && loadSubscriptions()}>
                My Tools
              </TabsTrigger>
              <TabsTrigger value="transactions" onClick={() => !transactions.length && loadTransactions()}>
                Transactions
              </TabsTrigger>
              <TabsTrigger value="profile">Profile</TabsTrigger>
            </TabsList>

            {/* My Tools Tab */}
            <TabsContent value="tools" className="space-y-8">
              <section>
                <div className="mb-6 flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">My Tools</h2>
                    <p className="text-muted-foreground">Active subscriptions from approved transactions</p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={loadSubscriptions}
                    disabled={loadingSubscriptions}
                  >
                    {loadingSubscriptions ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Refresh"
                    )}
                  </Button>
                </div>

                {loadingSubscriptions ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : subscriptions.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {subscriptions.map((sub: any) => {
                      const daysRemaining = Math.ceil(
                        (new Date(sub.valid_till).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                      );
                      
                      return (
                        <Card key={sub.id} className="border-2 hover:border-primary/50 transition-colors">
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div>
                                <CardTitle className="text-lg">{sub.tool_name}</CardTitle>
                                <CardDescription className="mt-1">
                                  {sub.category?.toUpperCase()}
                                </CardDescription>
                              </div>
                              <Badge variant="secondary" className="text-xs">
                                {daysRemaining}d left
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            {sub.description && (
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {sub.description}
                              </p>
                            )}
                            
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              <span>Valid until {new Date(sub.valid_till).toLocaleDateString()}</span>
                            </div>

                            {sub.has_access && sub.route ? (
                              <Button 
                                className="w-full" 
                                onClick={() => router.push(sub.route)}
                              >
                                <ExternalLink className="mr-2 h-4 w-4" />
                                Open Tool
                              </Button>
                            ) : (
                              <Button 
                                className="w-full" 
                                variant="outline"
                                disabled
                              >
                                Access Not Available
                              </Button>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <Card className="border-2 border-dashed">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                      <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Active Tools</h3>
                      <p className="text-muted-foreground mb-6 max-w-md">
                        You don't have any active tool subscriptions yet. Browse our catalog and make a purchase to get started.
                      </p>
                      <Button onClick={() => router.push("/")}>
                        Browse Tools
                      </Button>
                    </CardContent>
                  </Card>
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
            </TabsContent>

            {/* Transactions Tab */}
            <TabsContent value="transactions" className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-foreground mb-2">My Transactions</h2>
                <p className="text-muted-foreground">View your payment submissions and approval status</p>
              </div>

              {loadingTransactions ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : transactions.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground mb-4">
                      No transactions yet. Add tools to cart and checkout to make your first purchase.
                    </p>
                    <Link href="/for-ca">
                      <Button>Browse Tools</Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {transactions.map((txn) => (
                    <Card key={txn.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg mb-2">
                              Transaction #{txn.transaction_id}
                            </CardTitle>
                            <CardDescription>
                              {new Date(txn.created_at).toLocaleDateString('en-IN', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </CardDescription>
                          </div>
                          <div>
                            {txn.status === 'pending' && (
                              <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400">
                                <Clock className="mr-1 h-3 w-3" />
                                Pending Review
                              </Badge>
                            )}
                            {txn.status === 'approved' && (
                              <Badge variant="default" className="bg-green-500/10 text-green-700 dark:text-green-400">
                                <CheckCircle className="mr-1 h-3 w-3" />
                                Approved
                              </Badge>
                            )}
                            {txn.status === 'rejected' && (
                              <Badge variant="destructive">
                                <XCircle className="mr-1 h-3 w-3" />
                                Rejected
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <p className="text-sm font-medium mb-2">Tools Purchased:</p>
                          <div className="flex flex-wrap gap-2">
                            {txn.cart_items?.map((item: any, idx: number) => (
                              <Badge key={idx} variant="secondary">
                                {item.tool_name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t">
                          <span className="text-sm text-muted-foreground">Total Amount</span>
                          <span className="text-xl font-bold">₹{txn.amount?.toLocaleString('en-IN')}</span>
                        </div>
                        {txn.status === 'rejected' && txn.rejection_reason && (
                          <Alert variant="destructive">
                            <AlertDescription>
                              <strong>Rejection Reason:</strong> {txn.rejection_reason}
                            </AlertDescription>
                          </Alert>
                        )}
                        {txn.status === 'pending' && (
                          <Alert>
                            <AlertDescription>
                              Your transaction is being reviewed. You'll receive access within 24 hours after approval.
                            </AlertDescription>
                          </Alert>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Profile Tab */}
            <TabsContent value="profile" className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-foreground mb-2">Profile Settings</h2>
                <p className="text-muted-foreground">Manage your contact and billing information</p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                  <CardDescription>Update your contact details for billing and communication</CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingProfile ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : (
                    <form onSubmit={handleProfileUpdate} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="mobile">Mobile Number</Label>
                        <Input
                          id="mobile"
                          type="tel"
                          value={profile.mobile_number}
                          onChange={(e) => setProfile({ ...profile, mobile_number: e.target.value })}
                          placeholder="+91 98765 43210"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          value={profile.city}
                          onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                          placeholder="Ahmedabad"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="state">State</Label>
                        <Input
                          id="state"
                          value={profile.state}
                          onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                          placeholder="Gujarat"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="gst">GST Number (Optional)</Label>
                        <Input
                          id="gst"
                          value={profileForm.gst_number}
                          onChange={(e) => setProfileForm({ ...profileForm, gst_number: e.target.value.toUpperCase() })}
                          placeholder="22AAAAA0000A1Z5"
                          maxLength={15}
                          className={profileForm.gst_number && !validateGstNumber(profileForm.gst_number) ? "border-destructive" : ""}
                        />
                        <p className="text-xs text-muted-foreground">
                          {profileForm.gst_number && !validateGstNumber(profileForm.gst_number)
                            ? "❌ Invalid format. Example: 22AAAAA0000A1Z5"
                            : "For GST invoice generation"
                          }
                        </p>
                      </div>

                      <Button type="submit" className="w-full">
                        Save Changes
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </>
  );
}