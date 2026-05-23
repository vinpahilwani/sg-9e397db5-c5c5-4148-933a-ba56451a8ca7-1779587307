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
  AlertCircle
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
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [users, setUsers] = useState<UserWithLicenses[]>([]);
  const [settings, setSettings] = useState<OrganizationSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);

  // Form states
  const [productForm, setProductForm] = useState<Partial<Product>>({});
  const [toolForm, setToolForm] = useState<Partial<Tool>>({});
  const [categoryForm, setCategoryForm] = useState<Partial<Category>>({});
  const [adminForm, setAdminForm] = useState({ email: "" });

  // Dialog states
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [toolDialogOpen, setToolDialogOpen] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [adminDialogOpen, setAdminDialogOpen] = useState(false);

  // Edit states
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [editingTool, setEditingTool] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);

  // Other states
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [pendingHTMLFile, setPendingHTMLFile] = useState<File | null>(null);
  const [uploadingHTML, setUploadingHTML] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingQR, setUploadingQR] = useState(false);
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>("all");

  // Stats calculation
  const stats = useMemo(() => ({
    totalUsers: users.length,
    totalTools: tools.length,
    pendingTransactions: transactions.filter(t => t.status === 'pending').length,
    activeSubscriptions: subscriptions.filter(s => s.is_active && new Date(s.valid_till) >= new Date()).length,
  }), [users, tools, transactions, subscriptions]);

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
        adminsData,
        usersData,
        settingsData,
        categoriesData,
        transactionsData,
        subscriptionsData
      ] = await Promise.all([
        getAllProducts(),
        getAllTools(),
        loadAdminUsers(),
        getAllUsersWithLicenses(),
        getSettings(),
        getAllCategories(),
        getAllTransactions(),
        loadAllSubscriptions(),
      ]);

      setProducts(productsData);
      setTools(toolsData);
      setAdminUsers(adminsData);
      setUsers(usersData);
      setSettings(settingsData);
      setCategories(categoriesData);
      setTransactions(transactionsData.success && transactionsData.data ? transactionsData.data : []);
      setSubscriptions(subscriptionsData);
    } catch (error) {
      console.error("Error loading admin data:", error);
    }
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

  const handleToolSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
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

  const openToolDialog = (tool?: Tool) => {
    if (tool) {
      setToolForm(tool);
      setEditingTool(tool.id);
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Users</CardDescription>
                <CardTitle className="text-3xl">{stats.totalUsers}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Tools</CardDescription>
                <CardTitle className="text-3xl">{stats.totalTools}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Pending Transactions</CardDescription>
                <CardTitle className="text-3xl">{stats.pendingTransactions}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Active Subscriptions</CardDescription>
                <CardTitle className="text-3xl text-secondary">{stats.activeSubscriptions}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full max-w-6xl grid-cols-6 mb-8">
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
              <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="tools">Tools</TabsTrigger>
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            {/* Transactions Tab - Optimized */}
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
                                  <Button size="sm" variant="destructive" onClick={async () => {
                                    const reason = prompt('Rejection reason (optional):');
                                    if (reason !== null) {
                                      const result = await rejectTransaction(txn.id, reason || undefined);
                                      if (result.success) {
                                        toast({ title: "Transaction rejected" });
                                        loadData();
                                      }
                                    }
                                  }}>
                                    <Trash2 className="h-4 w-4" />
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

            {/* Subscriptions Tab - Simplified */}
            <TabsContent value="subscriptions">
              <Card>
                <CardHeader>
                  <CardTitle>All Subscriptions</CardTitle>
                  <CardDescription>View active and expired subscriptions</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Tool</TableHead>
                        <TableHead>Valid Till</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {subscriptions.map((sub) => {
                        const isExpired = new Date(sub.valid_till) < new Date();
                        return (
                          <TableRow key={sub.id}>
                            <TableCell>{sub.user_email}</TableCell>
                            <TableCell>{sub.tool_name}</TableCell>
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
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Users Tab - Simplified */}
            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle>User Management ({users.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Email</TableHead>
                        <TableHead>Active Tools</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((u) => (
                        <TableRow key={u.email}>
                          <TableCell>{u.email}</TableCell>
                          <TableCell>
                            {u.active_tools.length > 0 ? (
                              <div className="flex gap-1">
                                {u.active_tools.map(t => (
                                  <Badge key={t} variant="secondary">{t.toUpperCase()}</Badge>
                                ))}
                              </div>
                            ) : (
                              <span className="text-sm text-muted-foreground">None</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {u.has_active_license ? (
                              <Badge variant="secondary">Active</Badge>
                            ) : (
                              <Badge variant="outline">Inactive</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tools Tab - Keep essential functionality */}
            <TabsContent value="tools">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-2xl font-bold">Tools Management</h2>
                </div>
                <Button onClick={() => openToolDialog()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Tool
                </Button>
              </div>
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tools.map((tool) => (
                      <TableRow key={tool.id}>
                        <TableCell>{tool.name}</TableCell>
                        <TableCell><code className="text-xs">{tool.code}</code></TableCell>
                        <TableCell>
                          {tool.is_free ? "Free" : `₹${tool.price?.toLocaleString('en-IN')}`}
                        </TableCell>
                        <TableCell>
                          {tool.is_active && <Badge variant="secondary">Active</Badge>}
                          {tool.is_free && <Badge variant="outline">Free</Badge>}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => openToolDialog(tool)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </TabsContent>

            {/* Products Tab - Simplified */}
            <TabsContent value="products">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Product Management</h2>
                <Button onClick={() => openProductDialog()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product
                </Button>
              </div>
              <Card>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell>{p.title}</TableCell>
                        <TableCell><Badge variant="outline">{p.category.toUpperCase()}</Badge></TableCell>
                        <TableCell>{p.price_label}</TableCell>
                        <TableCell>
                          {p.is_active ? <Badge variant="secondary">Active</Badge> : <Badge variant="outline">Inactive</Badge>}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => openProductDialog(p)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </TabsContent>

            {/* Settings Tab - Kept as is */}
            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle>Organization Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  {settings && (
                    <form onSubmit={handleSettingsSubmit} className="space-y-4">
                      <div>
                        <Label>Business Name</Label>
                        <Input
                          value={settings.business_name}
                          onChange={(e) => setSettings({ ...settings, business_name: e.target.value })}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>WhatsApp Number</Label>
                          <Input
                            value={settings.whatsapp_number || ""}
                            onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label>UPI ID</Label>
                          <Input
                            value={settings.upi_id || ""}
                            onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })}
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Payment Instructions</Label>
                        <Textarea
                          value={settings.payment_instructions || ""}
                          onChange={(e) => setSettings({ ...settings, payment_instructions: e.target.value })}
                          rows={4}
                        />
                      </div>
                      {settings.qr_code_url && (
                        <div>
                          <Label>Current QR Code</Label>
                          <img src={settings.qr_code_url} alt="QR Code" className="w-48 h-48 mt-2" />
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
                      </div>
                      <Button type="submit" disabled={savingSettings}>
                        {savingSettings ? "Saving..." : "Save Settings"}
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