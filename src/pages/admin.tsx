import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Plus, Pencil, Trash2, AlertCircle, CheckCircle, LogOut, Shield } from "lucide-react";
import type { Product, License, AdminUser } from "@/types";
import { getAllProducts, createProduct, updateProduct, deleteProduct } from "@/services/productService";
import { getAllLicenses, createLicense, updateLicense, deleteLicense } from "@/services/adminLicenseService";
import { getAllTools, createTool, updateTool, deleteTool, uploadToolHTML, type Tool } from "@/services/toolsService";
import { getAllUsersWithLicenses, type UserWithLicenses } from "@/services/userService";
import { getSettings, updateSettings, uploadQRCode, type OrganizationSettings } from "@/services/settingsService";
import { getAllCategories, createCategory, updateCategory, deleteCategory, getToolCategories, setToolCategories, type Category } from "@/services/categoryService";
import { getAllTransactions, approveTransaction, rejectTransaction } from "@/services/transactionService";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

export default function AdminPage() {
  const { user, loading, signOut, isAdmin } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [tools, setTools] = useState<Tool[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [users, setUsers] = useState<UserWithLicenses[]>([]);
  const [settings, setSettings] = useState<OrganizationSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState("transactions");
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingQR, setUploadingQR] = useState(false);

  // Product form state
  const [productForm, setProductForm] = useState<Partial<Product>>({});
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>("all");

  // License form state
  const [licenseForm, setLicenseForm] = useState<Partial<License>>({});
  const [licenseDialogOpen, setLicenseDialogOpen] = useState(false);
  const [editingLicense, setEditingLicense] = useState<string | null>(null);

  // Tool form state
  const [toolForm, setToolForm] = useState<Partial<Tool>>({});
  const [toolDialogOpen, setToolDialogOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<string | null>(null);
  const [uploadingHTML, setUploadingHTML] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [pendingHTMLFile, setPendingHTMLFile] = useState<File | null>(null);

  // Category form state
  const [categoryForm, setCategoryForm] = useState<Partial<Category>>({});
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);

  // Admin user form state
  const [adminForm, setAdminForm] = useState({ email: "" });
  const [adminDialogOpen, setAdminDialogOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user && isAdmin) {
      loadData();
    }
  }, [user, isAdmin]);

  const loadData = async () => {
    setLoadingData(true);
    const [productsData, licensesData, toolsData, adminsData, usersData, settingsData, categoriesData, transactionsData, subscriptionsData] = await Promise.all([
      getAllProducts(),
      getAllLicenses(),
      getAllTools(),
      loadAdminUsers(),
      loadUsersWithSubscriptions(),
      getSettings(),
      getAllCategories(),
      getAllTransactions(),
      loadAllSubscriptions(),
    ]);
    setProducts(productsData);
    setLicenses(licensesData);
    setTools(toolsData);
    setAdminUsers(adminsData);
    setUsers(usersData);
    setSettings(settingsData);
    setCategories(categoriesData);
    setTransactions(transactionsData.success && transactionsData.data ? transactionsData.data : []);
    setSubscriptions(subscriptionsData);
    setLoadingData(false);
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

    // Get user emails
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
    const { data, error } = await supabase
      .from("admin_users")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (error) {
      console.error("Error loading admin users:", error);
      return [];
    }
    return data || [];
  };

  const loadUsersWithSubscriptions = async (): Promise<UserWithLicenses[]> => {
    // Get all profiles
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, email, mobile_number, created_at")
      .order("created_at", { ascending: false });

    if (profilesError || !profiles) {
      console.error("Error loading profiles:", profilesError);
      return [];
    }

    // Get all subscriptions with tool details
    const { data: subscriptions, error: subsError } = await supabase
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
      `);

    if (subsError) {
      console.error("Error loading subscriptions:", subsError);
      return [];
    }

    const now = new Date();

    // Map users with their subscriptions
    return profiles.map(profile => {
      const userSubs = subscriptions?.filter((s: any) => s.user_id === profile.id) || [];
      
      const activeSubs = userSubs.filter((s: any) => 
        s.is_active && new Date(s.valid_till) >= now
      );

      const activeTools = [...new Set(activeSubs.map((s: any) => s.tools?.code || ''))].filter(Boolean);

      // Convert subscriptions to license format for display compatibility
      const licenses = userSubs.map((s: any) => ({
        id: s.id,
        email: profile.email,
        license_key: s.transaction_id || `sub-${s.id}`,
        tools: s.tools?.code || '',
        valid_till: s.valid_till,
        status: (s.is_active && new Date(s.valid_till) >= now ? 'active' : 'revoked') as "active" | "revoked",
        created_at: s.created_at || profile.created_at,
      }));

      return {
        id: profile.id,
        email: profile.email,
        mobile_number: profile.mobile_number,
        created_at: profile.created_at,
        active_tools: activeTools,
        licenses: licenses,
        has_active_license: activeSubs.length > 0,
      };
    }).filter(user => user.licenses.length > 0); // Only show users with at least one subscription
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from("admin_users")
        .insert({ email: adminForm.email });
      
      if (error) throw error;
      
      setAdminDialogOpen(false);
      setAdminForm({ email: "" });
      loadData();
    } catch (error) {
      console.error("Error adding admin:", error);
      alert("Failed to add admin user. The email might already be an admin.");
    }
  };

  const handleDeleteAdmin = async (email: string) => {
    // Prevent deletion if this is the last admin
    if (adminUsers.length <= 1) {
      alert("Cannot delete the last admin user. Add another admin first.");
      return;
    }

    if (confirm(`Are you sure you want to revoke admin access for ${email}?`)) {
      try {
        const { error } = await supabase
          .from("admin_users")
          .delete()
          .eq("email", email);
        
        if (error) throw error;
        loadData();
      } catch (error) {
        console.error("Error deleting admin:", error);
      }
    }
  };

  const handleHTMLUpload = async (e: React.ChangeEvent<HTMLInputElement>, toolId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".html") && !file.name.endsWith(".htm")) {
      alert("Please upload an HTML file (.html or .htm)");
      return;
    }

    setUploadingHTML(true);
    const tool = tools.find(t => t.id === toolId);
    const url = await uploadToolHTML(file, tool?.code || "tool");
    
    if (url) {
      await updateTool(toolId, { html_file_url: url });
      loadData();
      alert("HTML file uploaded successfully!");
    } else {
      alert("Failed to upload HTML file. Please try again.");
    }
    
    setUploadingHTML(false);
    e.target.value = "";
  };

  const openCategoryDialog = (category?: Category) => {
    if (category) {
      setCategoryForm(category);
      setEditingCategory(category.id);
    } else {
      setCategoryForm({ is_active: true, display_order: 0 });
      setEditingCategory(null);
    }
    setCategoryDialogOpen(true);
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingCategory) {
      await updateCategory(editingCategory, categoryForm);
    } else {
      await createCategory(categoryForm);
    }
    
    setCategoryDialogOpen(false);
    loadData();
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm("Are you sure you want to delete this category? This will remove it from all tools.")) {
      await deleteCategory(id);
      loadData();
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await updateProduct(editingProduct, productForm);
      } else {
        await createProduct(productForm as Omit<Product, "id" | "created_at">);
      }
      setProductDialogOpen(false);
      setProductForm({});
      setEditingProduct(null);
      loadData();
    } catch (error) {
      console.error("Error saving product:", error);
    }
  };

  const handleLicenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingLicense) {
        await updateLicense(editingLicense, licenseForm);
      } else {
        await createLicense(licenseForm as Omit<License, "id" | "created_at">);
      }
      setLicenseDialogOpen(false);
      setLicenseForm({});
      setEditingLicense(null);
      loadData();
    } catch (error) {
      console.error("Error saving license:", error);
    }
  };

  const handleToolSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Auto-generate route from code
    const route = `/tools/${toolForm.code}`;
    const toolData = { ...toolForm, route };
    
    if (editingTool) {
      const success = await updateTool(editingTool, toolData);
      if (success) {
        await setToolCategories(editingTool, selectedCategories);
        setToolDialogOpen(false);
        loadData();
      }
    } else {
      const newTool = await createTool(toolData as Omit<Tool, "id" | "created_at">);
      if (newTool) {
        await setToolCategories(newTool.id, selectedCategories);
        
        // Upload pending HTML file if one was selected during creation
        if (pendingHTMLFile) {
          setUploadingHTML(true);
          const url = await uploadToolHTML(pendingHTMLFile, newTool.code);
          if (url) {
            await updateTool(newTool.id, { html_file_url: url });
          }
          setUploadingHTML(false);
          setPendingHTMLFile(null);
        }
        
        setToolDialogOpen(false);
        loadData();
      }
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      await deleteProduct(id);
      loadData();
    }
  };

  const handleDeleteLicense = async (id: string) => {
    if (confirm("Are you sure you want to delete this license?")) {
      await deleteLicense(id);
      loadData();
    }
  };

  const handleDeleteTool = async (id: string) => {
    if (confirm("Are you sure you want to delete this tool?")) {
      await deleteTool(id);
      loadData();
    }
  };

  const openProductDialog = (product?: Product) => {
    if (product) {
      setProductForm(product);
      setEditingProduct(product.id);
    } else {
      setProductForm({ is_active: true, display_order: 0 });
      setEditingProduct(null);
    }
    setProductDialogOpen(true);
  };

  const openLicenseDialog = (license?: License) => {
    if (license) {
      setLicenseForm(license);
      setEditingLicense(license.id);
    } else {
      const oneYearFromNow = new Date();
      oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
      setLicenseForm({
        status: "active",
        valid_till: oneYearFromNow.toISOString().split("T")[0],
      });
      setEditingLicense(null);
    }
    setLicenseDialogOpen(true);
  };

  const openToolDialog = (tool?: Tool) => {
    if (tool) {
      setToolForm(tool);
      setEditingTool(tool.id);
      // Load tool categories
      getToolCategories(tool.id).then(setSelectedCategories);
    } else {
      setToolForm({ is_active: true, is_free: false });
      setEditingTool(null);
      setSelectedCategories([]);
    }
    setPendingHTMLFile(null);
    setToolDialogOpen(true);
  };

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
      alert("Settings saved successfully!");
    } else {
      alert("Failed to save settings. Please try again.");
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
      alert("QR code uploaded successfully!");
    } else {
      alert("Failed to upload QR code. Please try again.");
    }
    
    setUploadingQR(false);
  };

  const handleApproveTransaction = async (transactionId: string) => {
    try {
      const result = await approveTransaction(transactionId);
      if (result.success) {
        toast({
          title: "Success",
          description: result.message,
        });
        loadData(); // Reload all data to refresh transactions and subscriptions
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

  if (loading || loadingData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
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
                Back to Dashboard
              </Button>
              <Button variant="outline" onClick={async () => { await signOut(); router.push("/login"); }}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full max-w-6xl grid-cols-8 mb-8">
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="licenses">Licenses</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="tools">Tools</TabsTrigger>
              <TabsTrigger value="categories">Categories</TabsTrigger>
              <TabsTrigger value="admins">Admins</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            {/* Transactions Tab */}
            <TabsContent value="transactions" className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Transaction Management</h2>
                  <p className="text-muted-foreground">Review and approve user payment submissions</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3 mb-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Pending Review</CardDescription>
                    <CardTitle className="text-3xl">
                      {transactions.filter(t => t.status === 'pending').length}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Approved</CardDescription>
                    <CardTitle className="text-3xl text-secondary">
                      {transactions.filter(t => t.status === 'approved').length}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Rejected</CardDescription>
                    <CardTitle className="text-3xl text-destructive">
                      {transactions.filter(t => t.status === 'rejected').length}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>

              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Transaction ID</TableHead>
                      <TableHead>Tools</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Payment Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                          No transactions yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      transactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="font-medium">
                            {transaction.user_email || 'Unknown'}
                          </TableCell>
                          <TableCell>
                            <code className="text-xs">{transaction.transaction_id}</code>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {transaction.cart_items?.map((item: any, idx: number) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {item.tool_name}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            ₹{transaction.amount?.toLocaleString('en-IN')}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{transaction.payment_method}</Badge>
                          </TableCell>
                          <TableCell>
                            {transaction.status === 'pending' && (
                              <Badge variant="outline" className="bg-yellow-500/10 text-yellow-700 dark:text-yellow-400">
                                Pending
                              </Badge>
                            )}
                            {transaction.status === 'approved' && (
                              <Badge variant="secondary">
                                <CheckCircle className="mr-1 h-3 w-3" />
                                Approved
                              </Badge>
                            )}
                            {transaction.status === 'rejected' && (
                              <Badge variant="destructive">
                                Rejected
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(transaction.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {transaction.status === 'pending' ? (
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="default"
                                  onClick={async () => {
                                    if (confirm('Approve this transaction and activate subscriptions?')) {
                                      const result = await approveTransaction(transaction.id);
                                      if (result.success) {
                                        alert('Transaction approved! User subscriptions activated.');
                                        loadData();
                                      } else {
                                        alert('Error: ' + result.message);
                                      }
                                    }
                                  }}
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={async () => {
                                    const reason = prompt('Reason for rejection (optional):');
                                    if (reason !== null) {
                                      const result = await rejectTransaction(transaction.id, reason || undefined);
                                      if (result.success) {
                                        alert('Transaction rejected.');
                                        loadData();
                                      } else {
                                        alert('Error: ' + result.message);
                                      }
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : (
                              <div className="text-xs text-muted-foreground">
                                {transaction.reviewed_at && (
                                  <span>
                                    {new Date(transaction.reviewed_at).toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Card>
            </TabsContent>

            {/* Products Tab */}
            <TabsContent value="products" className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Product Management</h2>
                  <p className="text-muted-foreground">Manage product listings and pricing</p>
                </div>
                <div className="flex gap-2 items-center">
                  <Select value={productCategoryFilter} onValueChange={setProductCategoryFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="ca">CA</SelectItem>
                      <SelectItem value="hospital">Hospital</SelectItem>
                      <SelectItem value="hotel">Hotel</SelectItem>
                      <SelectItem value="nri">NRI</SelectItem>
                    </SelectContent>
                  </Select>
                  <Sheet open={productDialogOpen} onOpenChange={setProductDialogOpen}>
                    <SheetTrigger asChild>
                      <Button onClick={() => openProductDialog()}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Product
                      </Button>
                    </SheetTrigger>
                    <SheetContent className="overflow-y-auto">
                      <SheetHeader>
                        <SheetTitle>{editingProduct ? "Edit Product" : "Create New Product"}</SheetTitle>
                        <SheetDescription>
                          Fill in the product details below
                        </SheetDescription>
                      </SheetHeader>
                      <form onSubmit={handleProductSubmit} className="space-y-4 mt-4">
                        <div className="space-y-2">
                          <Label htmlFor="product-name">Product Name</Label>
                          <Input
                            id="product-name"
                            value={productForm.title || ""}
                            onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                            placeholder="CA Tools Bundle"
                            required
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="product-slug">Product Slug</Label>
                          <Input
                            id="product-slug"
                            value={productForm.slug || ""}
                            onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                            placeholder="ca-tools"
                            required
                          />
                          <p className="text-xs text-muted-foreground">
                            Used in URLs and internally (e.g., "ca-tools", "hospital-bundle")
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label>Included Tools</Label>
                          <div className="border rounded-lg p-4 space-y-2">
                            {tools
                              .filter(tool => !tool.is_free)
                              .map((tool) => {
                                const isChecked = productForm.tools?.split(',').map(t => t.trim()).includes(tool.code) || false;
                                return (
                                  <div key={tool.id} className="flex items-center space-x-2">
                                    <input
                                      type="checkbox"
                                      id={`tool-${tool.id}`}
                                      checked={isChecked}
                                      onChange={(e) => {
                                        const currentTools = productForm.tools?.split(',').map(t => t.trim()).filter(t => t) || [];
                                        let newTools: string[];
                                        
                                        if (e.target.checked) {
                                          newTools = [...currentTools, tool.code];
                                        } else {
                                          newTools = currentTools.filter(t => t !== tool.code);
                                        }
                                        
                                        setProductForm({ ...productForm, tools: newTools.join(',') });
                                      }}
                                      className="h-4 w-4"
                                    />
                                    <Label htmlFor={`tool-${tool.id}`} className="font-normal cursor-pointer">
                                      {tool.name} ({tool.code})
                                    </Label>
                                  </div>
                                );
                              })}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Select all tools included in this product offering
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="product-price">Price Label</Label>
                            <Input
                              id="product-price"
                              value={productForm.price_label || ""}
                              onChange={(e) => setProductForm({ ...productForm, price_label: e.target.value })}
                              placeholder="₹5,000 / year"
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="product-category">Category</Label>
                            <Select
                              value={productForm.category || "ca"}
                              onValueChange={(value: any) => setProductForm({ ...productForm, category: value })}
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
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="product-description">Description</Label>
                          <Textarea
                            id="product-description"
                            value={productForm.description || ""}
                            onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                            placeholder="Professional tools for Chartered Accountants..."
                          />
                        </div>

                        <SheetFooter>
                          <Button type="submit">
                            {editingProduct ? "Update Product" : "Create Product"}
                          </Button>
                        </SheetFooter>
                      </form>
                    </SheetContent>
                  </Sheet>
                </div>
              </div>

              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead>Tools</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products
                      .filter(product => productCategoryFilter === "all" || product.category === productCategoryFilter)
                      .map((product) => (
                      <TableRow key={product.id}>
                        <TableCell>
                          <Badge variant="outline">{product.category.toUpperCase()}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">{product.title}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{product.slug}</TableCell>
                        <TableCell className="text-sm">{product.tools}</TableCell>
                        <TableCell>{product.price_label}</TableCell>
                        <TableCell>
                          {product.is_active ? (
                            <Badge variant="secondary">
                              <CheckCircle className="mr-1 h-3 w-3" />
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="outline">Inactive</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={() => openProductDialog(product)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeleteProduct(product.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </TabsContent>

            {/* Licenses Tab */}
            <TabsContent value="licenses" className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">User Subscriptions</h2>
                  <p className="text-muted-foreground">View all active and expired tool subscriptions</p>
                </div>
                <Button variant="outline" onClick={loadData}>
                  Refresh
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-4 mb-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Total Subscriptions</CardDescription>
                    <CardTitle className="text-3xl">
                      {subscriptions.length}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Active</CardDescription>
                    <CardTitle className="text-3xl text-secondary">
                      {subscriptions.filter(s => s.is_active && new Date(s.valid_till) >= new Date()).length}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Expired</CardDescription>
                    <CardTitle className="text-3xl text-muted-foreground">
                      {subscriptions.filter(s => new Date(s.valid_till) < new Date()).length}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardDescription>Unique Users</CardDescription>
                    <CardTitle className="text-3xl">
                      {new Set(subscriptions.map(s => s.user_id)).size}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </div>

              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Tool</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Valid From</TableHead>
                      <TableHead>Valid Till</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Transaction</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subscriptions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                          No subscriptions yet
                        </TableCell>
                      </TableRow>
                    ) : (
                      subscriptions.map((sub) => {
                        const isExpired = new Date(sub.valid_till) < new Date();
                        const daysRemaining = Math.ceil(
                          (new Date(sub.valid_till).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                        );
                        
                        return (
                          <TableRow key={sub.id}>
                            <TableCell className="font-medium">
                              {sub.user_email}
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="font-medium">{sub.tool_name}</p>
                                <code className="text-xs text-muted-foreground">{sub.tool_code}</code>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{sub.tool_category.toUpperCase()}</Badge>
                            </TableCell>
                            <TableCell>
                              {sub.tool_price === 0 ? (
                                <span className="text-sm text-muted-foreground">Free</span>
                              ) : (
                                <span className="text-sm font-medium">₹{sub.tool_price.toLocaleString('en-IN')}</span>
                              )}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(sub.valid_from).toLocaleDateString('en-IN')}
                            </TableCell>
                            <TableCell className="text-sm">
                              {new Date(sub.valid_till).toLocaleDateString('en-IN')}
                              {!isExpired && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  {daysRemaining}d remaining
                                </p>
                              )}
                            </TableCell>
                            <TableCell>
                              {isExpired ? (
                                <Badge variant="outline" className="text-muted-foreground">
                                  Expired
                                </Badge>
                              ) : sub.is_active ? (
                                <Badge variant="secondary">
                                  <CheckCircle className="mr-1 h-3 w-3" />
                                  Active
                                </Badge>
                              ) : (
                                <Badge variant="outline">Inactive</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {sub.transaction_id ? (
                                <code className="text-xs">{sub.transaction_id.slice(0, 8)}...</code>
                              ) : (
                                <span className="text-xs text-muted-foreground">Manual</span>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </Card>
            </TabsContent>

            {/* Users Tab */}
            <TabsContent value="users" className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">User Management</h2>
                  <p className="text-muted-foreground">View all registered users and their license status</p>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>All Registered Users ({users.length})</CardTitle>
                  <CardDescription>
                    Complete overview of user accounts and their tool access
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {users.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No users with licenses found</p>
                      <p className="text-sm mt-2">Users appear here once they have at least one license</p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Email</TableHead>
                          <TableHead>Active Tools</TableHead>
                          <TableHead>Licenses</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((userWithLicenses) => (
                          <TableRow key={userWithLicenses.email}>
                            <TableCell className="font-medium">
                              <div>
                                <p>{userWithLicenses.email}</p>
                                {userWithLicenses.mobile_number && (
                                  <p className="text-sm text-muted-foreground mt-1">
                                    📱 {userWithLicenses.mobile_number}
                                  </p>
                                )}
                                <p className="text-xs text-muted-foreground mt-1">
                                  Joined {new Date(userWithLicenses.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              {userWithLicenses.active_tools.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {userWithLicenses.active_tools.map((tool) => (
                                    <Badge key={tool} variant="secondary">
                                      {tool.toUpperCase()}
                                    </Badge>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-sm text-muted-foreground">No active tools</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="space-y-2">
                                {userWithLicenses.licenses.map((license) => {
                                  const isExpired = new Date(license.valid_till) < new Date();
                                  const isActive = license.status === "active";
                                  const daysRemaining = Math.ceil(
                                    (new Date(license.valid_till).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                                  );
                                  
                                  return (
                                    <div key={license.id} className="text-sm">
                                      <div className="flex items-center gap-2">
                                        <span className="font-mono text-xs">
                                          {license.tools}
                                        </span>
                                        {!isActive || isExpired ? (
                                          <Badge variant="outline" className="text-xs">Expired</Badge>
                                        ) : (
                                          <Badge variant="secondary" className="text-xs">
                                            {daysRemaining}d left
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-xs text-muted-foreground">
                                        Until {new Date(license.valid_till).toLocaleDateString()}
                                      </p>
                                    </div>
                                  );
                                })}
                              </div>
                            </TableCell>
                            <TableCell>
                              {userWithLicenses.has_active_license ? (
                                <Badge variant="secondary">
                                  <CheckCircle className="mr-1 h-3 w-3" />
                                  Active
                                </Badge>
                              ) : (
                                <Badge variant="outline">
                                  <AlertCircle className="mr-1 h-3 w-3" />
                                  Inactive
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => {
                                  setActiveTab("licenses");
                                }}
                              >
                                View Details
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tools Tab */}
            <TabsContent value="tools" className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Tools Management</h2>
                  <p className="text-muted-foreground">Manage individual tools and their configurations</p>
                </div>
                <Sheet open={toolDialogOpen} onOpenChange={setToolDialogOpen}>
                  <SheetTrigger asChild>
                    <Button onClick={() => openToolDialog()}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Tool
                    </Button>
                  </SheetTrigger>
                  <SheetContent className="overflow-y-auto">
                    <SheetHeader>
                      <SheetTitle>{editingTool ? "Edit Tool" : "Create New Tool"}</SheetTitle>
                      <SheetDescription>
                        Define tool properties and access settings
                      </SheetDescription>
                    </SheetHeader>
                    <form onSubmit={handleToolSubmit} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="tool-name">Tool Name</Label>
                        <Input
                          id="tool-name"
                          value={toolForm.name || ""}
                          onChange={(e) => setToolForm({ ...toolForm, name: e.target.value })}
                          placeholder="CA Tax Calculator"
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="tool-code">Tool Code</Label>
                        <Input
                          id="tool-code"
                          value={toolForm.code || ""}
                          onChange={(e) => setToolForm({ ...toolForm, code: e.target.value })}
                          placeholder="ca-tax-calc"
                          required
                          disabled={!!editingTool}
                        />
                        <p className="text-xs text-muted-foreground">
                          Used in URLs (auto-generates route: /tools/{toolForm.code || "code"})
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label>Categories</Label>
                        <div className="border rounded-lg p-4 space-y-2 max-h-48 overflow-y-auto">
                          {categories.map((category) => (
                            <div key={category.id} className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                id={`category-${category.id}`}
                                checked={selectedCategories.includes(category.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedCategories([...selectedCategories, category.id]);
                                  } else {
                                    setSelectedCategories(selectedCategories.filter(id => id !== category.id));
                                  }
                                }}
                                className="h-4 w-4"
                              />
                              <Label htmlFor={`category-${category.id}`} className="font-normal cursor-pointer">
                                {category.name}
                              </Label>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Select all categories this tool belongs to
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="tool-description">Description</Label>
                        <Textarea
                          id="tool-description"
                          value={toolForm.description || ""}
                          onChange={(e) => setToolForm({ ...toolForm, description: e.target.value })}
                          placeholder="Professional tax calculation tool..."
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="tool-price">Price (₹)</Label>
                        <Input
                          id="tool-price"
                          type="number"
                          min="0"
                          step="1"
                          value={toolForm.price || 0}
                          onChange={(e) => setToolForm({ ...toolForm, price: parseInt(e.target.value) || 0 })}
                          placeholder="5000"
                          disabled={toolForm.is_free}
                        />
                        <p className="text-xs text-muted-foreground">
                          Annual subscription price (0 for free tools)
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="tool-html">HTML Content File</Label>
                        <div className="space-y-2">
                          {toolForm.html_file_url && (
                            <div className="border rounded-lg p-3 bg-muted/30">
                              <p className="text-sm text-muted-foreground mb-1">Current HTML file:</p>
                              <a 
                                href={toolForm.html_file_url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-sm text-primary hover:underline"
                              >
                                View HTML File
                              </a>
                            </div>
                          )}
                          {pendingHTMLFile && (
                            <div className="border rounded-lg p-3 bg-accent/30">
                              <p className="text-sm text-muted-foreground mb-1">File ready to upload:</p>
                              <p className="text-sm font-medium">{pendingHTMLFile.name}</p>
                            </div>
                          )}
                          <Input
                            id="tool-html"
                            type="file"
                            accept=".html,.htm"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;

                              if (!file.name.endsWith(".html") && !file.name.endsWith(".htm")) {
                                alert("Please upload an HTML file (.html or .htm)");
                                e.target.value = "";
                                return;
                              }

                              if (editingTool) {
                                handleHTMLUpload(e, editingTool);
                              } else {
                                setPendingHTMLFile(file);
                              }
                            }}
                            disabled={uploadingHTML}
                          />
                          <p className="text-xs text-muted-foreground">
                            {editingTool 
                              ? "Upload HTML file (.html or .htm) - uploads immediately" 
                              : "Select HTML file (.html or .htm) - will upload after tool creation"}
                          </p>
                          {uploadingHTML && (
                            <p className="text-xs text-primary flex items-center gap-2">
                              <Loader2 className="h-3 w-3 animate-spin" />
                              Uploading...
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="tool-free"
                            checked={toolForm.is_free || false}
                            onChange={(e) => setToolForm({ ...toolForm, is_free: e.target.checked })}
                            className="h-4 w-4"
                          />
                          <Label htmlFor="tool-free" className="cursor-pointer">
                            Free Tool (no license required)
                          </Label>
                        </div>

                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="tool-active"
                            checked={toolForm.is_active || false}
                            onChange={(e) => setToolForm({ ...toolForm, is_active: e.target.checked })}
                            className="h-4 w-4"
                          />
                          <Label htmlFor="tool-active" className="cursor-pointer">
                            Active (visible to users)
                          </Label>
                        </div>
                      </div>

                      <SheetFooter>
                        <Button type="submit">
                          {editingTool ? "Update Tool" : "Create Tool"}
                        </Button>
                      </SheetFooter>
                    </form>
                  </SheetContent>
                </Sheet>
              </div>

              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>HTML Status</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tools.map((tool) => (
                      <TableRow key={tool.id}>
                        <TableCell className="font-medium">{tool.name}</TableCell>
                        <TableCell>
                          <code className="text-xs">{tool.code}</code>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{tool.category}</Badge>
                        </TableCell>
                        <TableCell>
                          {tool.is_free ? (
                            <span className="text-sm text-muted-foreground">Free</span>
                          ) : (
                            <span className="text-sm font-medium">₹{tool.price?.toLocaleString('en-IN') || 0}</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <code className="text-xs">{tool.route}</code>
                        </TableCell>
                        <TableCell>
                          {tool.html_file_url ? (
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">
                                <CheckCircle className="mr-1 h-3 w-3" />
                                HTML Uploaded
                              </Badge>
                              <a 
                                href={`/tools/view/${tool.code}`}
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-xs text-primary hover:underline"
                              >
                                View
                              </a>
                            </div>
                          ) : (
                            <Badge variant="outline">
                              <AlertCircle className="mr-1 h-3 w-3" />
                              No HTML
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {tool.is_free ? (
                              <Badge variant="secondary">Free</Badge>
                            ) : (
                              <Badge variant="default">Licensed</Badge>
                            )}
                            {tool.is_active && <Badge variant="outline">Active</Badge>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" onClick={() => openToolDialog(tool)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeleteTool(tool.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </TabsContent>

            {/* Categories Tab */}
            <TabsContent value="categories" className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Categories Management</h2>
                  <p className="text-muted-foreground">Manage custom categories for tools</p>
                </div>
                <Sheet open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
                  <SheetTrigger asChild>
                    <Button onClick={() => openCategoryDialog()}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Category
                    </Button>
                  </SheetTrigger>
                  <SheetContent className="overflow-y-auto">
                    <SheetHeader>
                      <SheetTitle>{editingCategory ? "Edit Category" : "Create New Category"}</SheetTitle>
                      <SheetDescription>
                        Categories are used to group tools and control access
                      </SheetDescription>
                    </SheetHeader>
                    <form onSubmit={handleCategorySubmit} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="cat-name">Name</Label>
                        <Input
                          id="cat-name"
                          value={categoryForm.name || ""}
                          onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                          placeholder="Finance"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cat-slug">Slug</Label>
                        <Input
                          id="cat-slug"
                          value={categoryForm.slug || ""}
                          onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })}
                          placeholder="finance"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cat-desc">Description</Label>
                        <Textarea
                          id="cat-desc"
                          value={categoryForm.description || ""}
                          onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                          placeholder="Financial tools..."
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="cat-order">Display Order</Label>
                          <Input
                            id="cat-order"
                            type="number"
                            value={categoryForm.display_order || 0}
                            onChange={(e) => setCategoryForm({ ...categoryForm, display_order: parseInt(e.target.value) })}
                          />
                        </div>
                        <div className="flex items-center space-x-2 mt-8">
                          <input
                            type="checkbox"
                            id="cat-active"
                            checked={categoryForm.is_active !== false}
                            onChange={(e) => setCategoryForm({ ...categoryForm, is_active: e.target.checked })}
                            className="h-4 w-4"
                          />
                          <Label htmlFor="cat-active" className="cursor-pointer">Active</Label>
                        </div>
                      </div>
                      <SheetFooter>
                        <Button type="submit">
                          {editingCategory ? "Update Category" : "Create Category"}
                        </Button>
                      </SheetFooter>
                    </form>
                  </SheetContent>
                </Sheet>
              </div>

              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell>{category.display_order}</TableCell>
                        <TableCell className="font-medium">{category.name}</TableCell>
                        <TableCell><code className="text-xs">{category.slug}</code></TableCell>
                        <TableCell>
                          {category.is_active ? (
                            <Badge variant="secondary">Active</Badge>
                          ) : (
                            <Badge variant="outline">Inactive</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm" onClick={() => openCategoryDialog(category)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeleteCategory(category.id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </TabsContent>

            {/* Admin Users Tab */}
            <TabsContent value="admins" className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Admin Users Management</h2>
                  <p className="text-muted-foreground">Grant or revoke admin access to users</p>
                </div>
                <Sheet open={adminDialogOpen} onOpenChange={setAdminDialogOpen}>
                  <SheetTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Admin
                    </Button>
                  </SheetTrigger>
                  <SheetContent className="overflow-y-auto">
                    <SheetHeader>
                      <SheetTitle>Add Admin User</SheetTitle>
                      <SheetDescription>
                        Grant admin access to a user by their email address
                      </SheetDescription>
                    </SheetHeader>
                    <form onSubmit={handleAddAdmin} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="admin-email">Email Address</Label>
                        <Input
                          id="admin-email"
                          type="email"
                          value={adminForm.email}
                          onChange={(e) => setAdminForm({ email: e.target.value })}
                          placeholder="user@example.com"
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          The user must already have an account to access the admin area
                        </p>
                      </div>
                      <SheetFooter>
                        <Button type="submit">Add Admin</Button>
                      </SheetFooter>
                    </form>
                  </SheetContent>
                </Sheet>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Current Admin Users</CardTitle>
                  <CardDescription>
                    Users with full access to the admin area
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Alert className="mb-4">
                    <Shield className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Super Admins:</strong> vinpahilwani@gmail.com, pgrtca@gmail.com, deepapahilwani@gmail.com
                    </AlertDescription>
                  </Alert>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Email</TableHead>
                        <TableHead>Added On</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {adminUsers.map((admin) => (
                        <TableRow key={admin.email}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <Shield className="h-4 w-4 text-primary" />
                              {admin.email}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(admin.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleDeleteAdmin(admin.email)}
                              disabled={adminUsers.length <= 1}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold">Organization Settings</h2>
                <p className="text-muted-foreground">Manage business details and payment information</p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Business & Payment Configuration</CardTitle>
                  <CardDescription>
                    Configure WhatsApp number, QR code, and other organization details
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {settings ? (
                    <form onSubmit={handleSettingsSubmit} className="space-y-6">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="business-name">Business Name</Label>
                          <Input
                            id="business-name"
                            value={settings.business_name}
                            onChange={(e) => setSettings({ ...settings, business_name: e.target.value })}
                            placeholder="PGRT Tools Portal"
                            required
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="whatsapp">WhatsApp Number</Label>
                            <Input
                              id="whatsapp"
                              value={settings.whatsapp_number || ""}
                              onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                              placeholder="+91 98765 43210"
                            />
                            <p className="text-xs text-muted-foreground">
                              For payment confirmations
                            </p>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="upi">UPI ID</Label>
                            <Input
                              id="upi"
                              value={settings.upi_id || ""}
                              onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })}
                              placeholder="yourname@upi"
                            />
                            <p className="text-xs text-muted-foreground">
                              Your payment UPI address
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="org-gst">Organization GST Number</Label>
                          <Input
                            id="org-gst"
                            value={settings.organization_gst_number || ""}
                            onChange={(e) => setSettings({ ...settings, organization_gst_number: e.target.value })}
                            placeholder="22AAAAA0000A1Z5"
                            maxLength={15}
                          />
                          <p className="text-xs text-muted-foreground">
                            Your business GST number for invoices
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="support-email">Support Email</Label>
                          <Input
                            id="support-email"
                            type="email"
                            value={settings.support_email || ""}
                            onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                            placeholder="support@pgrttools.com"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="payment-instructions">Payment Instructions</Label>
                          <Textarea
                            id="payment-instructions"
                            value={settings.payment_instructions || ""}
                            onChange={(e) => setSettings({ ...settings, payment_instructions: e.target.value })}
                            placeholder="Instructions for customers after payment..."
                            rows={4}
                          />
                          <p className="text-xs text-muted-foreground">
                            Shown on category pages alongside QR code
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="qr-code">Payment QR Code</Label>
                          <div className="space-y-4">
                            {settings.qr_code_url && (
                              <div className="border rounded-lg p-4 bg-muted/30">
                                <p className="text-sm text-muted-foreground mb-2">Current QR Code:</p>
                                <img 
                                  src={settings.qr_code_url} 
                                  alt="Payment QR Code" 
                                  className="w-48 h-48 object-contain border rounded"
                                />
                              </div>
                            )}
                            <div>
                              <Input
                                id="qr-code"
                                type="file"
                                accept="image/*"
                                onChange={handleQRCodeUpload}
                                disabled={uploadingQR}
                              />
                              <p className="text-xs text-muted-foreground mt-1">
                                Upload a new QR code image (PNG, JPG)
                              </p>
                              {uploadingQR && (
                                <p className="text-xs text-primary mt-2 flex items-center gap-2">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  Uploading...
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button type="submit" disabled={savingSettings}>
                          {savingSettings ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            "Save Settings"
                          )}
                        </Button>
                        <Button 
                          type="button" 
                          variant="outline"
                          onClick={() => loadData()}
                        >
                          Reset
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                      <p>Loading settings...</p>
                    </div>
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