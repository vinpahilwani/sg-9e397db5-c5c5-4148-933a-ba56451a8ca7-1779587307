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
import { ExternalLink, Calendar, AlertCircle, Package, Clock, Loader2, User, FileText, Building2, Hotel, Users, Info, LogOut, Receipt, CheckCircle, XCircle } from "lucide-react";
import { getUserSubscriptions, type ToolSubscription } from "@/services/subscriptionService";
import { getUserTransactions, type Transaction } from "@/services/transactionService";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

export default function DashboardPage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"tools" | "transactions" | "profile">("tools");
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(true);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ email: "", mobile_number: "" });
  
  // Profile form state
  const [profileFormState, setProfileFormState] = useState({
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
      if (activeTab === "transactions") {
        loadTransactions();
      }
      if (activeTab === "profile") {
        loadProfile();
      }
    }
  }, [user, activeTab]);

  const loadSubscriptions = async () => {
    if (!user) return;
    
    setLoadingSubscriptions(true);
    try {
      // Get user's active subscriptions with tool details directly from tools table
      const { data: subs, error: subsError } = await supabase
        .from("subscriptions")
        .select(`
          id,
          tool_id,
          valid_from,
          valid_till,
          is_active,
          tools (
            id,
            name,
            code,
            category,
            description,
            route
          )
        `)
        .eq("user_id", user.id)
        .eq("is_active", true)
        .gte("valid_till", new Date().toISOString())
        .order("valid_from", { ascending: false });

      if (subsError) {
        console.error("Subscriptions query error:", subsError);
        toast({
          title: "Error Loading Tools",
          description: subsError.message || "Failed to load your tools. Please try refreshing the page.",
          variant: "destructive",
        });
        setSubscriptions([]);
        return;
      }

      // Map subscriptions for display
      const validSubs = (subs || []).map((sub: any) => {
        const tool = sub.tools;
        
        return {
          ...sub,
          tool_name: tool?.name || "Unknown Tool",
          tool_code: tool?.code || "",
          category: tool?.category || "",
          description: tool?.description || "",
          route: tool?.route || "",
          has_access: !!tool,
        };
      });

      setSubscriptions(validSubs);
    } catch (err: any) {
      console.error("Error loading subscriptions:", err);
      toast({
        title: "Error Loading Tools",
        description: err.message || "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
      setSubscriptions([]);
    } finally {
      setLoadingSubscriptions(false);
    }
  };

  const loadTransactions = async () => {
    if (!user) return;
    
    setLoadingTransactions(true);
    try {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTransactions(data || []);
    } catch (err: any) {
      console.error("Error loading transactions:", err);
      toast({
        title: "Error",
        description: "Failed to load purchase history",
        variant: "destructive",
      });
    } finally {
      setLoadingTransactions(false);
    }
  };

  const loadProfile = async () => {
    if (!user) return;
    
    setLoadingProfile(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) throw error;
      setProfile(data);
      setProfileForm({
        email: data?.email || "",
        mobile_number: data?.mobile_number || "",
      });
    } catch (err: any) {
      console.error("Error loading profile:", err);
      toast({
        title: "Error",
        description: "Failed to load profile",
        variant: "destructive",
      });
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleUpdateProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!user) return;

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          mobile_number: profileForm.mobile_number,
          updated_at: new Date().toISOString()
        })
        .eq("id", user.id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
      setEditingProfile(false);
      loadProfile();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to update profile",
        variant: "destructive",
      });
    }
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
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "tools" | "transactions" | "profile")}>
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="tools" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                My Tools
              </TabsTrigger>
              <TabsTrigger value="transactions" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Purchase History
              </TabsTrigger>
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Profile
              </TabsTrigger>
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

                            {sub.has_access && sub.tool_code ? (
                              <a 
                                href={`/tools/view/${sub.tool_code}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block"
                              >
                                <Button className="w-full">
                                  <ExternalLink className="mr-2 h-4 w-4" />
                                  Open Tool
                                </Button>
                              </a>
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
                                {item.tool_name || item.name || item.title || "Tool"}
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
            <TabsContent value="profile">
              {loadingProfile ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Profile Settings</CardTitle>
                        <CardDescription>Manage your account information</CardDescription>
                      </div>
                      {!editingProfile ? (
                        <Button onClick={() => setEditingProfile(true)} variant="outline">
                          Edit Profile
                        </Button>
                      ) : (
                        <div className="flex gap-2">
                          <Button onClick={handleUpdateProfile} size="sm">
                            Save Changes
                          </Button>
                          <Button 
                            onClick={() => {
                              setEditingProfile(false);
                              setProfileForm({
                                email: profile?.email || "",
                                mobile_number: profile?.mobile_number || "",
                              });
                            }} 
                            variant="outline"
                            size="sm"
                          >
                            Cancel
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-foreground">Email</label>
                        <Input
                          type="email"
                          value={profileForm.email}
                          disabled
                          className="mt-1"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Email cannot be changed. Contact support if needed.
                        </p>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-foreground">Mobile Number</label>
                        <Input
                          type="tel"
                          value={profileForm.mobile_number}
                          onChange={(e) => setProfileForm({ ...profileForm, mobile_number: e.target.value })}
                          disabled={!editingProfile}
                          placeholder="Enter your mobile number"
                          className="mt-1"
                        />
                      </div>

                      <div className="pt-4 border-t">
                        <h3 className="text-sm font-medium mb-2">Account Information</h3>
                        <div className="space-y-2 text-sm text-muted-foreground">
                          <p>User ID: <span className="font-mono">{profile?.id}</span></p>
                          <p>Joined: {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </>
  );
}