import { useEffect, useState, useMemo } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Loader2, 
  Users, 
  Package, 
  DollarSign, 
  Activity,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Download,
  RefreshCcw,
  LogOut,
  Trash2,
  Plus,
  Pencil,
  AlertCircle,
  X,
  Upload,
  FileText
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
import type { Product, License, AdminUser } from "@/types";
import { getAllProducts, createProduct, updateProduct, deleteProduct } from "@/services/productService";
import { getAllLicenses, createLicense, updateLicense, deleteLicense } from "@/services/adminLicenseService";
import { getAllTools, createTool, updateTool, deleteTool, uploadToolHTML, type Tool } from "@/services/toolsService";
import { getAllUsersWithLicenses, type UserWithLicenses } from "@/services/userService";
import { getSettings, updateSettings, uploadQRCode, type OrganizationSettings } from "@/services/settingsService";
import { getAllCategories, createCategory, updateCategory, deleteCategory, getToolCategories, setToolCategories, type Category } from "@/services/categoryService";
import { getAllTransactions, approveTransaction, rejectTransaction } from "@/services/transactionService";

export default function AdminPage() {
  const { user, loading: authLoading, signOut, isAdmin } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [loadingData, setLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState("transactions");

  // Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [tools, setTools] = useState<Tool[]>([]);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [users, setUsers] = useState<UserWithLicenses[]>([]);
  const [settings, setSettings] = useState<OrganizationSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);

  // Profiles for admin user email lookup
  const [profiles, setProfiles] = useState<any[]>([]);

  // Drawer states
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerType, setDrawerType] = useState<"product" | "tool" | "license" | "category" | "admin">("product");
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [productForm, setProductForm] = useState<Partial<Product>>({});
  const [toolForm, setToolForm] = useState<Partial<Tool>>({});
  const [licenseForm, setLicenseForm] = useState<Partial<License>>({});
  const [categoryForm, setCategoryForm] = useState<Partial<Category>>({});
  const [adminForm, setAdminForm] = useState({ email: "" });

  // Tool specific states
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [pendingHTMLFile, setPendingHTMLFile] = useState<File | null>(null);
  const [uploadingHTML, setUploadingHTML] = useState(false);

  // Settings states
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingQR, setUploadingQR] = useState(false);

  // Stats calculation
  const stats = useMemo(() => ({
    totalUsers: users.length,
    totalTools: tools.length,
    totalLicenses: licenses.length,
    pendingTransactions: transactions.filter(t => t.status === 'pending').length,
    activeSubscriptions: subscriptions.filter(s => s.is_active && new Date(s.valid_till) >= new Date()).length,
    adminUsers: adminUsers.length,
  }), [users, tools, licenses, transactions, subscriptions, adminUsers]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && isAdmin) {
      loadData();
    }
  }, [user, isAdmin]);

  const loadData = async () => {
    setLoadingData(true);
    try {
      const [
        productsData,
        toolsData,
        licensesData,
        adminsData,
        usersData,
        settingsData,
        categoriesData,
        transactionsData,
        subscriptionsData,
        profilesData,
      ] = await Promise.all([
        getAllProducts(),
        getAllTools(),
        getAllLicenses(),
        loadAdminUsers(),
        getAllUsersWithLicenses(),
        getSettings(),
        getAllCategories(),
        getAllTransactions(),
        loadAllSubscriptions(),
        loadAllProfiles(),
      ]);

      setProducts(productsData);
      setTools(toolsData);
      setLicenses(licensesData);
      setAdminUsers(adminsData);
      setUsers(usersData);
      setSettings(settingsData);
      setCategories(categoriesData);
      setTransactions(transactionsData.success && transactionsData.data ? transactionsData.data : []);
      setSubscriptions(subscriptionsData);
      setProfiles(profilesData);
    } catch (error) {
      console.error("Error loading admin data:", error);
      toast({
        title: "Error",
        description: "Failed to load admin data",
        variant: "destructive",
      });
    }
    setLoadingData(false);
  };

  const loadAllProfiles = async () => {
    console.log("📋 Loading all profiles...");
    const { data, error } = await supabase
      .from("profiles")
      .select("id, email")
      .order("created_at", { ascending: false });
    
    if (error) {
      console.error("❌ Error loading profiles:", error);
      return [];
    }
    console.log("✅ Loaded profiles:", data?.length || 0);
    return data || [];
  };

  const loadAllSubscriptions = async () => {
    const { data, error } = await supabase
      .from("subscriptions")
      .select(`
        id,
        user_id,
        tool_id,
        valid_from,
        valid_till,
        is_active,
        transaction_id,
        created_at,
        tools (
          name,
          code,
          category,
          price
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading subscriptions:", error);
      return [];
    }

    const userIds = [...new Set(data?.map((s: any) => s.user_id) || [])];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, email")
      .in("id", userIds);

    const profileMap = new Map(profiles?.map(p => [p.id, p.email]) || []);

    return (data || []).map((sub: any) => ({
      ...sub,
      user_email: profileMap.get(sub.user_id) || "Unknown",
      tool_name: sub.tools?.name || "Unknown Tool",
      tool_code: sub.tools?.code || "",
      tool_category: sub.tools?.category || "ca",
      tool_price: sub.tools?.price || 0,
    }));
  };

  const loadAdminUsers = async (): Promise<AdminUser[]> => {
    console.log("👑 Loading admin users...");
    const { data, error } = await supabase
      .from("admin_users")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (error) {
      console.error("❌ Error loading admin users:", error);
      return [];
    }
    console.log("✅ Loaded admin users:", data?.length || 0);
    return data || [];
  };

  // Drawer management
  const openDrawer = (type: typeof drawerType, item?: any) => {
    setDrawerType(type);
    setEditingId(item?.id || null);
    
    switch (type) {
      case "product":
        setProductForm(item || { is_active: true, display_order: 0 });
        break;
      case "tool":
        setToolForm(item || { is_active: true, is_free: false });
        if (item) {
          getToolCategories(item.id).then(setSelectedCategories);
        } else {
          setSelectedCategories([]);
        }
        setPendingHTMLFile(null);
        break;
      case "license":
        setLicenseForm(item || { status: "active" });
        break;
      case "category":
        setCategoryForm(item || { is_active: true });
        break;
      case "admin":
        setAdminForm({ email: "" });
        break;
    }
    
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setEditingId(null);
    setProductForm({});
    setToolForm({});
    setLicenseForm({});
    setCategoryForm({});
    setAdminForm({ email: "" });
    setSelectedCategories([]);
    setPendingHTMLFile(null);
  };

  // Transaction handlers
  const handleApproveTransaction = async (transactionId: string) => {
    try {
      const result = await approveTransaction(transactionId);
      if (result.success) {
        toast({
          title: "Success",
          description: result.message,
        });
        loadData();
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to approve transaction",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "An unexpected error occurred",
        variant: "destructive",
      });
    }
  };

  const handleRejectTransaction = async (transactionId: string) => {
    const reason = prompt('Rejection reason (optional):');
    if (reason !== null) {
      const result = await rejectTransaction(transactionId, reason || undefined);
      if (result.success) {
        toast({ title: "Transaction rejected" });
        loadData();
      }
    }
  };

  // Product handlers
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateProduct(editingId, productForm);
        toast({ title: "Product updated successfully" });
      } else {
        await createProduct(productForm as Omit<Product, "id" | "created_at">);
        toast({ title: "Product created successfully" });
      }
      closeDrawer();
      loadData();
    } catch (error) {
      console.error("Error saving product:", error);
      toast({
        title: "Error",
        description: "Failed to save product",
        variant: "destructive",
      });
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      const success = await deleteProduct(id);
      if (success) {
        toast({ title: "Product deleted" });
        loadData();
      }
    }
  };

  // Tool handlers
  const handleToolSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const route = `/tools/view/${toolForm.code}`;
    const toolData = { ...toolForm, route };
    
    try {
      if (editingId) {
        const success = await updateTool(editingId, toolData);
        if (success) {
          await setToolCategories(editingId, selectedCategories);
          toast({ title: "Tool updated successfully" });
          closeDrawer();
          loadData();
        }
      } else {
        const newTool = await createTool(toolData as Omit<Tool, "id" | "created_at">);
        if (newTool) {
          await setToolCategories(newTool.id, selectedCategories);
          
          if (pendingHTMLFile) {
            setUploadingHTML(true);
            const url = await uploadToolHTML(pendingHTMLFile, newTool.code);
            if (url) {
              await updateTool(newTool.id, { html_file_url: url });
            }
            setUploadingHTML(false);
          }
          
          toast({ title: "Tool created successfully" });
          closeDrawer();
          loadData();
        }
      }
    } catch (error) {
      console.error("Error saving tool:", error);
      toast({
        title: "Error",
        description: "Failed to save tool",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTool = async (id: string) => {
    if (confirm("Are you sure you want to delete this tool?")) {
      const success = await deleteTool(id);
      if (success) {
        toast({ title: "Tool deleted" });
        loadData();
      }
    }
  };

  // License handlers
  const handleLicenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateLicense(editingId, licenseForm);
        toast({ title: "License updated successfully" });
      } else {
        await createLicense(licenseForm as Omit<License, "id" | "created_at">);
        toast({ title: "License created successfully" });
      }
      closeDrawer();
      loadData();
    } catch (error) {
      console.error("Error saving license:", error);
      toast({
        title: "Error",
        description: "Failed to save license",
        variant: "destructive",
      });
    }
  };

  const handleDeleteLicense = async (id: string) => {
    if (confirm("Are you sure you want to delete this license?")) {
      const success = await deleteLicense(id);
      if (success) {
        toast({ title: "License deleted" });
        loadData();
      }
    }
  };

  // Category handlers
  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateCategory(editingId, categoryForm);
        toast({ title: "Category updated successfully" });
      } else {
        await createCategory(categoryForm as Omit<Category, "id" | "created_at">);
        toast({ title: "Category created successfully" });
      }
      closeDrawer();
      loadData();
    } catch (error) {
      console.error("Error saving category:", error);
      toast({
        title: "Error",
        description: "Failed to save category",
        variant: "destructive",
      });
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm("Are you sure you want to delete this category?")) {
      const success = await deleteCategory(id);
      if (success) {
        toast({ title: "Category deleted" });
        loadData();
      }
    }
  };

  // Admin user handlers
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data: existingUser } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", adminForm.email)
        .single();

      if (!existingUser) {
        toast({
          title: "Error",
          description: "User with this email does not exist",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase
        .from("admin_users")
        .insert({ user_id: existingUser.id });

      if (error) throw error;

      toast({ title: "Admin user added successfully" });
      closeDrawer();
      loadData();
    } catch (error: any) {
      console.error("Error adding admin:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to add admin user",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAdmin = async (userId: string) => {
    if (confirm("Are you sure you want to remove admin privileges?")) {
      const { error } = await supabase
        .from("admin_users")
        .delete()
        .eq("user_id", userId);

      if (!error) {
        toast({ title: "Admin privileges removed" });
        loadData();
      }
    }
  };

  // Settings handlers
  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    
    setSavingSettings(true);
    const success = await updateSettings({
      business_name: settings.business_name,
      whatsapp_number: settings.whatsapp_number,
      upi_id: settings.upi_id,
      payment_instructions: settings.payment_instructions,
      support_email: settings.support_email,
      organization_gst_number: settings.organization_gst_number,
    });
    
    setSavingSettings(false);
    
    if (success) {
      toast({ title: "Settings saved successfully" });
    } else {
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      });
    }
  };

  const handleQRCodeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingQR(true);
    const url = await uploadQRCode(file);
    
    if (url) {
      setSettings(prev => prev ? { ...prev, qr_code_url: url } : null);
      await updateSettings({ qr_code_url: url });
      toast({ title: "QR code uploaded successfully" });
    } else {
      toast({
        title: "Error",
        description: "Failed to upload QR code",
        variant: "destructive",
      });
    }
    
    setUploadingQR(false);
  };

  if (authLoading || loadingData) {
    return (
      <>
        <SEO title="Admin Dashboard - PGRT Tools Portal" />
        <Navigation />
        <div className="min-h-screen flex flex-col items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </>
    );
  }

  if (!user) {
    return null;
  }

  if (!isAdmin) {
    return (
      <>
        <SEO title="Admin - Access Denied" />
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-destructive">Access Denied</CardTitle>
              <CardDescription>
                You do not have permission to access the admin area.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Only authorized administrators can access this page.
                </AlertDescription>
              </Alert>
              <Button onClick={() => router.push("/dashboard")} className="w-full">
                Return to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO title="Admin - PGRT Tools Portal" />
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => router.push("/dashboard")}>
                Dashboard
              </Button>
              <Button variant="outline" onClick={async () => { await signOut(); router.push("/login"); }}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs">Users</CardDescription>
                <CardTitle className="text-2xl">{stats.totalUsers}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs">Tools</CardDescription>
                <CardTitle className="text-2xl">{stats.totalTools}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs">Licenses</CardDescription>
                <CardTitle className="text-2xl">{stats.totalLicenses}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs">Pending</CardDescription>
                <CardTitle className="text-2xl">{stats.pendingTransactions}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs">Active Subs</CardDescription>
                <CardTitle className="text-2xl text-secondary">{stats.activeSubscriptions}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs">Admins</CardDescription>
                <CardTitle className="text-2xl">{stats.adminUsers}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full max-w-7xl grid-cols-9 mb-8">
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
              <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="tools">Tools</TabsTrigger>
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="licenses">Licenses</TabsTrigger>
              <TabsTrigger value="categories">Categories</TabsTrigger>
              <TabsTrigger value="admins">Admin Users</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            {/* Transactions Tab */}
            <TabsContent value="transactions">
              <Card>
                <CardHeader>
                  <CardTitle>Transaction Management</CardTitle>
                  <CardDescription>Review and approve payment submissions</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Transaction ID</TableHead>
                        <TableHead>Tools</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                            No transactions yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        transactions.map((txn) => (
                          <TableRow key={txn.id}>
                            <TableCell className="font-medium">{txn.user_email || 'Unknown'}</TableCell>
                            <TableCell><code className="text-xs">{txn.transaction_id}</code></TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {txn.cart_items?.map((item: any, idx: number) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {item.tool_name}
                                  </Badge>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">₹{txn.amount?.toLocaleString('en-IN')}</TableCell>
                            <TableCell>
                              {txn.status === 'pending' && <Badge variant="outline">Pending</Badge>}
                              {txn.status === 'approved' && <Badge variant="secondary"><CheckCircle className="mr-1 h-3 w-3" />Approved</Badge>}
                              {txn.status === 'rejected' && <Badge variant="destructive">Rejected</Badge>}
                            </TableCell>
                            <TableCell className="text-sm">{new Date(txn.created_at).toLocaleDateString()}</TableCell>
                            <TableCell>
                              {txn.status === 'pending' && (
                                <div className="flex gap-1">
                                  <Button size="sm" onClick={() => {
                                    if (confirm('Approve this transaction?')) {
                                      handleApproveTransaction(txn.id);
                                    }
                                  }}>
                                    <CheckCircle className="h-4 w-4" />
                                  </Button>
                                  <Button size="sm" variant="destructive" onClick={() => handleRejectTransaction(txn.id)}>
                                    <XCircle className="h-4 w-4" />
                                  </Button>
                                </div>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Subscriptions Tab */}
            <TabsContent value="subscriptions">
              <Card>
                <CardHeader>
                  <CardTitle>All Subscriptions</CardTitle>
                  <CardDescription>
                    View active and expired subscriptions
                    <br/>
                    <span className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-1 block">
                      ⚠️ Note: Subscriptions and Licenses may overlap. Subscriptions are created from approved transactions 
                      and represent yearly tool access. Licenses are the original manual system. Consider migrating to 
                      a single system or clarifying their distinct roles.
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Tool</TableHead>
                        <TableHead>Valid From</TableHead>
                        <TableHead>Valid Till</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {subscriptions.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                            No subscriptions yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        subscriptions.map((sub) => {
                          const isExpired = new Date(sub.valid_till) < new Date();
                          return (
                            <TableRow key={sub.id}>
                              <TableCell>{sub.user_email}</TableCell>
                              <TableCell>{sub.tool_name}</TableCell>
                              <TableCell>{new Date(sub.valid_from).toLocaleDateString()}</TableCell>
                              <TableCell>{new Date(sub.valid_till).toLocaleDateString()}</TableCell>
                              <TableCell>
                                {isExpired ? (
                                  <Badge variant="outline">Expired</Badge>
                                ) : (
                                  <Badge variant="secondary">Active</Badge>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Users Tab */}
            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle>User Management ({users.length})</CardTitle>
                  <CardDescription>View all registered users and their licenses</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Email</TableHead>
                        <TableHead>Active Tools</TableHead>
                        <TableHead>Total Licenses</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Registered</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                            No users yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        users.map((u) => (
                          <TableRow key={u.email}>
                            <TableCell className="font-medium">{u.email}</TableCell>
                            <TableCell>
                              {u.active_tools.length > 0 ? (
                                <div className="flex gap-1 flex-wrap">
                                  {u.active_tools.map(t => (
                                    <Badge key={t} variant="secondary">{t.toUpperCase()}</Badge>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-sm text-muted-foreground">None</span>
                              )}
                            </TableCell>
                            <TableCell>{u.licenses?.length || 0}</TableCell>
                            <TableCell>
                              {u.has_active_license ? (
                                <Badge variant="secondary">Active</Badge>
                              ) : (
                                <Badge variant="outline">Inactive</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tools Tab */}
            <TabsContent value="tools">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-2xl font-bold">Tools Management</h2>
                  <p className="text-sm text-muted-foreground">Manage tools and HTML files</p>
                </div>
                <Button onClick={() => openDrawer("tool")}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Tool
                </Button>
              </div>
              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>HTML File</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tools.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                            No tools yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        tools.map((tool) => (
                          <TableRow key={tool.id}>
                            <TableCell className="font-medium">{tool.name}</TableCell>
                            <TableCell><code className="text-xs">{tool.code}</code></TableCell>
                            <TableCell>
                              {tool.is_free ? "Free" : `₹${tool.price?.toLocaleString('en-IN')}`}
                            </TableCell>
                            <TableCell>
                              {tool.html_file_url ? (
                                <Badge variant="secondary"><FileText className="mr-1 h-3 w-3" />Uploaded</Badge>
                              ) : (
                                <Badge variant="outline">No File</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                {tool.is_active && <Badge variant="secondary">Active</Badge>}
                                {tool.is_free && <Badge variant="outline">Free</Badge>}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => window.open(`/tools/view/${tool.code}`, '_blank')}
                                  title="View tool"
                                >
                                  <FileText className="h-4 w-4 text-primary" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => openDrawer("tool", tool)}>
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteTool(tool.id)}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Products Tab */}
            <TabsContent value="products">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-2xl font-bold">Product Management</h2>
                  <p className="text-sm text-muted-foreground">Manage product listings for category pages</p>
                </div>
                <Button onClick={() => openDrawer("product")}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product
                </Button>
              </div>
              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Order</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                            No products yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        products.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell className="font-medium">{p.title}</TableCell>
                            <TableCell><Badge variant="outline">{p.category.toUpperCase()}</Badge></TableCell>
                            <TableCell>{p.price_label}</TableCell>
                            <TableCell>{p.display_order}</TableCell>
                            <TableCell>
                              {p.is_active ? <Badge variant="secondary">Active</Badge> : <Badge variant="outline">Inactive</Badge>}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="sm" onClick={() => openDrawer("product", p)}>
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteProduct(p.id)}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Licenses Tab */}
            <TabsContent value="licenses">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-2xl font-bold">License Management</h2>
                  <p className="text-sm text-muted-foreground">Manually create and manage licenses</p>
                </div>
                <Button onClick={() => openDrawer("license")}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add License
                </Button>
              </div>
              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>License Key</TableHead>
                        <TableHead>User Email</TableHead>
                        <TableHead>Tool</TableHead>
                        <TableHead>Valid Until</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {licenses.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                            No licenses yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        licenses.map((license) => {
                          const tool = tools.find(t => t.code === license.tools);
                          return (
                            <TableRow key={license.id}>
                              <TableCell><code className="text-xs">{license.license_key}</code></TableCell>
                              <TableCell>{license.email || 'Unassigned'}</TableCell>
                              <TableCell>
                                {tool ? (
                                  <Badge variant="outline">{tool.name}</Badge>
                                ) : (
                                  <Badge variant="outline">{license.tools?.toUpperCase() || 'N/A'}</Badge>
                                )}
                              </TableCell>
                              <TableCell>
                                {license.valid_till ? new Date(license.valid_till).toLocaleDateString() : 'N/A'}
                              </TableCell>
                              <TableCell>
                                {license.status === 'active' && new Date(license.valid_till) > new Date() && <Badge variant="secondary">Active</Badge>}
                                {license.status === 'active' && new Date(license.valid_till) <= new Date() && <Badge variant="outline">Expired</Badge>}
                                {license.status === 'revoked' && <Badge variant="destructive">Revoked</Badge>}
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-1">
                                  <Button variant="ghost" size="sm" onClick={() => openDrawer("license", license)}>
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm" onClick={() => handleDeleteLicense(license.id)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Categories Tab */}
            <TabsContent value="categories">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-2xl font-bold">Category Management</h2>
                  <p className="text-sm text-muted-foreground">Manage tool categories</p>
                </div>
                <Button onClick={() => openDrawer("category")}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Category
                </Button>
              </div>
              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {categories.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                            No categories yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        categories.map((cat) => (
                          <TableRow key={cat.id}>
                            <TableCell className="font-medium">{cat.name}</TableCell>
                            <TableCell><code className="text-xs">{cat.slug}</code></TableCell>
                            <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                              {cat.description || 'No description'}
                            </TableCell>
                            <TableCell>
                              {cat.is_active ? <Badge variant="secondary">Active</Badge> : <Badge variant="outline">Inactive</Badge>}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="sm" onClick={() => openDrawer("category", cat)}>
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteCategory(cat.id)}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Admin Users Tab */}
            <TabsContent value="admins">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-2xl font-bold">Admin User Management</h2>
                  <p className="text-sm text-muted-foreground">Grant or revoke admin privileges</p>
                </div>
                <Button onClick={() => openDrawer("admin")}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Admin User
                </Button>
              </div>
              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User ID</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Added On</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {adminUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                            No admin users yet
                          </TableCell>
                        </TableRow>
                      ) : (
                        adminUsers.map((admin) => {
                          const profile = profiles.find(p => p.id === admin.user_id);
                          const email = profile?.email || 'Unknown';
                          
                          if (email === 'Unknown') {
                            console.warn("⚠️ No profile found for admin user:", admin.user_id, "Available profiles:", profiles.length);
                          }
                          
                          return (
                            <TableRow key={admin.user_id}>
                              <TableCell><code className="text-xs">{admin.user_id}</code></TableCell>
                              <TableCell className="font-medium">{email}</TableCell>
                              <TableCell>{new Date(admin.created_at).toLocaleDateString()}</TableCell>
                              <TableCell>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteAdmin(admin.user_id)}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle>Organization Settings</CardTitle>
                  <CardDescription>Configure payment and business information</CardDescription>
                </CardHeader>
                <CardContent>
                  {settings && (
                    <form onSubmit={handleSettingsSubmit} className="space-y-4">
                      <div>
                        <Label>Business Name</Label>
                        <Input
                          value={settings.business_name}
                          onChange={(e) => setSettings({ ...settings, business_name: e.target.value })}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>WhatsApp Number</Label>
                          <Input
                            value={settings.whatsapp_number || ""}
                            onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                            placeholder="+91XXXXXXXXXX"
                          />
                        </div>
                        <div>
                          <Label>UPI ID</Label>
                          <Input
                            value={settings.upi_id || ""}
                            onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })}
                            placeholder="username@upi"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Support Email</Label>
                          <Input
                            type="email"
                            value={settings.support_email || ""}
                            onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                            placeholder="support@example.com"
                          />
                        </div>
                        <div>
                          <Label>GST Number</Label>
                          <Input
                            value={settings.organization_gst_number || ""}
                            onChange={(e) => setSettings({ ...settings, organization_gst_number: e.target.value })}
                            placeholder="22AAAAA0000A1Z5"
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Payment Instructions</Label>
                        <Textarea
                          value={settings.payment_instructions || ""}
                          onChange={(e) => setSettings({ ...settings, payment_instructions: e.target.value })}
                          rows={4}
                          placeholder="Enter payment instructions for users..."
                        />
                      </div>
                      {settings.qr_code_url && (
                        <div>
                          <Label>Current QR Code</Label>
                          <img src={settings.qr_code_url} alt="Payment QR Code" className="w-48 h-48 mt-2 border rounded" />
                        </div>
                      )}
                      <div>
                        <Label>Upload New QR Code</Label>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleQRCodeUpload}
                          disabled={uploadingQR}
                        />
                        {uploadingQR && <p className="text-sm text-muted-foreground mt-1">Uploading...</p>}
                      </div>
                      <Button type="submit" disabled={savingSettings}>
                        {savingSettings ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : "Save Settings"}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {/* 25% Width Right Drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent className="w-[25vw] min-w-[400px] sm:max-w-[25vw] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editingId ? 'Edit' : 'Add'}{' '}
              {drawerType === 'product' && 'Product'}
              {drawerType === 'tool' && 'Tool'}
              {drawerType === 'license' && 'License'}
              {drawerType === 'category' && 'Category'}
              {drawerType === 'admin' && 'Admin User'}
            </SheetTitle>
            <SheetDescription>
              {editingId ? 'Update' : 'Create new'}{' '}
              {drawerType === 'product' && 'product listing'}
              {drawerType === 'tool' && 'tool'}
              {drawerType === 'license' && 'license'}
              {drawerType === 'category' && 'category'}
              {drawerType === 'admin' && 'admin user'}
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6">
            {/* Product Form */}
            {drawerType === 'product' && (
              <form onSubmit={handleProductSubmit} className="space-y-4">
                <div>
                  <Label>Title *</Label>
                  <Input
                    value={productForm.title || ""}
                    onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Category *</Label>
                  <Select
                    value={productForm.category || ""}
                    onValueChange={(value) => setProductForm({ ...productForm, category: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ca">CA</SelectItem>
                      <SelectItem value="hospital">Hospital</SelectItem>
                      <SelectItem value="hotel">Hotel</SelectItem>
                      <SelectItem value="nri">NRI</SelectItem>
                      <SelectItem value="all">All</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Description *</Label>
                  <Textarea
                    value={productForm.description || ""}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    rows={3}
                    required
                  />
                </div>
                <div>
                  <Label>Price Label *</Label>
                  <Input
                    value={productForm.price_label || ""}
                    onChange={(e) => setProductForm({ ...productForm, price_label: e.target.value })}
                    placeholder="₹1,499/year"
                    required
                  />
                </div>
                <div>
                  <Label>Display Order</Label>
                  <Input
                    type="number"
                    value={productForm.display_order || 0}
                    onChange={(e) => setProductForm({ ...productForm, display_order: parseInt(e.target.value) })}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_active"
                    checked={productForm.is_active || false}
                    onCheckedChange={(checked) => setProductForm({ ...productForm, is_active: checked as boolean })}
                  />
                  <Label htmlFor="is_active">Active</Label>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button type="submit" className="flex-1">
                    {editingId ? 'Update' : 'Create'}
                  </Button>
                  <Button type="button" variant="outline" onClick={closeDrawer}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            {/* Tool Form */}
            {drawerType === 'tool' && (
              <form onSubmit={handleToolSubmit} className="space-y-4">
                <div>
                  <Label>Tool Name *</Label>
                  <Input
                    value={toolForm.name || ""}
                    onChange={(e) => setToolForm({ ...toolForm, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Tool Code *</Label>
                  <Input
                    value={toolForm.code || ""}
                    onChange={(e) => setToolForm({ ...toolForm, code: e.target.value })}
                    placeholder="gst-calculator"
                    required
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={toolForm.description || ""}
                    onChange={(e) => setToolForm({ ...toolForm, description: e.target.value })}
                    rows={3}
                  />
                </div>
                <div>
                  <Label>Price (₹)</Label>
                  <Input
                    type="number"
                    value={toolForm.price || 0}
                    onChange={(e) => setToolForm({ ...toolForm, price: parseFloat(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>Categories</Label>
                  <div className="space-y-2 mt-2">
                    {categories.map((cat) => (
                      <div key={cat.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`cat-${cat.id}`}
                          checked={selectedCategories.includes(cat.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedCategories([...selectedCategories, cat.id]);
                            } else {
                              setSelectedCategories(selectedCategories.filter(id => id !== cat.id));
                            }
                          }}
                        />
                        <Label htmlFor={`cat-${cat.id}`}>{cat.name}</Label>
                      </div>
                    ))}
                  </div>
                </div>
                {!editingId && (
                  <div>
                    <Label>HTML File</Label>
                    <Input
                      type="file"
                      accept=".html,.htm"
                      onChange={(e) => setPendingHTMLFile(e.target.files?.[0] || null)}
                    />
                  </div>
                )}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_free"
                    checked={toolForm.is_free || false}
                    onCheckedChange={(checked) => setToolForm({ ...toolForm, is_free: checked as boolean })}
                  />
                  <Label htmlFor="is_free">Free Tool</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_active_tool"
                    checked={toolForm.is_active || false}
                    onCheckedChange={(checked) => setToolForm({ ...toolForm, is_active: checked as boolean })}
                  />
                  <Label htmlFor="is_active_tool">Active</Label>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button type="submit" className="flex-1" disabled={uploadingHTML}>
                    {uploadingHTML ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Uploading...</> : (editingId ? 'Update' : 'Create')}
                  </Button>
                  <Button type="button" variant="outline" onClick={closeDrawer}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            {/* License Form */}
            {drawerType === 'license' && (
              <form onSubmit={handleLicenseSubmit} className="space-y-4">
                <div>
                  <Label>License Key *</Label>
                  <Input
                    value={licenseForm.license_key || ""}
                    onChange={(e) => setLicenseForm({ ...licenseForm, license_key: e.target.value })}
                    placeholder="XXXX-XXXX-XXXX-XXXX"
                    required
                  />
                </div>
                <div>
                  <Label>User Email</Label>
                  <Input
                    type="email"
                    value={licenseForm.email || ""}
                    onChange={(e) => setLicenseForm({ ...licenseForm, email: e.target.value })}
                    placeholder="user@example.com"
                  />
                </div>
                <div>
                  <Label>Tool *</Label>
                  <Select
                    value={licenseForm.tools || ""}
                    onValueChange={(value) => setLicenseForm({ ...licenseForm, tools: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select tool" />
                    </SelectTrigger>
                    <SelectContent>
                      {tools.map((tool) => (
                        <SelectItem key={tool.id} value={tool.code}>
                          {tool.name} ({tool.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">
                    Select the specific tool this license grants access to
                  </p>
                </div>
                <div>
                  <Label>Valid Until *</Label>
                  <Input
                    type="date"
                    value={licenseForm.valid_till || ""}
                    onChange={(e) => setLicenseForm({ ...licenseForm, valid_till: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Status *</Label>
                  <Select
                    value={licenseForm.status || "active"}
                    onValueChange={(value) => setLicenseForm({ ...licenseForm, status: value as "active" | "revoked" })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                      <SelectItem value="revoked">Revoked</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button type="submit" className="flex-1">
                    {editingId ? 'Update' : 'Create'}
                  </Button>
                  <Button type="button" variant="outline" onClick={closeDrawer}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            {/* Category Form */}
            {drawerType === 'category' && (
              <form onSubmit={handleCategorySubmit} className="space-y-4">
                <div>
                  <Label>Category Name *</Label>
                  <Input
                    value={categoryForm.name || ""}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Category Slug *</Label>
                  <Input
                    value={categoryForm.slug || ""}
                    onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                    placeholder="ca, hospital, hotel, nri"
                    required
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={categoryForm.description || ""}
                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                    rows={3}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_active_cat"
                    checked={categoryForm.is_active || false}
                    onCheckedChange={(checked) => setCategoryForm({ ...categoryForm, is_active: checked as boolean })}
                  />
                  <Label htmlFor="is_active_cat">Active</Label>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button type="submit" className="flex-1">
                    {editingId ? 'Update' : 'Create'}
                  </Button>
                  <Button type="button" variant="outline" onClick={closeDrawer}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            {/* Admin User Form */}
            {drawerType === 'admin' && (
              <form onSubmit={handleAdminSubmit} className="space-y-4">
                <div>
                  <Label>User Email *</Label>
                  <Input
                    type="email"
                    value={adminForm.email}
                    onChange={(e) => setAdminForm({ email: e.target.value })}
                    placeholder="admin@example.com"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    User must already be registered in the system
                  </p>
                </div>
                <div className="flex gap-2 pt-4">
                  <Button type="submit" className="flex-1">
                    Add Admin
                  </Button>
                  <Button type="button" variant="outline" onClick={closeDrawer}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}