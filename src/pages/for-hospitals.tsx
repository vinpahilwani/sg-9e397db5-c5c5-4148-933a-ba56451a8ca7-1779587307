import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Navigation } from "@/components/Navigation";
import { SEO } from "@/components/SEO";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { getPublicToolsByCategory, type PublicTool } from "@/services/publicToolsService";
import { FileText, ShoppingCart } from "lucide-react";

export default function ForHospitalsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [tools, setTools] = useState<PublicTool[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTools();
  }, []);

  async function loadTools() {
    const data = await getPublicToolsByCategory("hospital");
    setTools(data);
    setLoading(false);
  }

  const handleAddToCart = (tool: PublicTool) => {
    if (!user) {
      router.push("/login?redirect=/for-hospitals");
      return;
    }

    addToCart({
      id: tool.id,
      tool_id: tool.id,
      tool_name: tool.name,
      tool_code: tool.code,
      category: tool.categories?.[0]?.slug || "general",
      price: tool.price,
      is_free: tool.is_free,
    });

    toast({
      title: "Added to Cart",
      description: `${tool.name} has been added to your cart`,
    });
  };

  return (
    <>
      <SEO 
        title="For Hospitals - PGRT Tools Portal"
        description="Professional medical billing and compliance tools for hospitals and healthcare providers."
      />
      <Navigation />
      <div className="min-h-screen bg-background">
        <main className="container py-12">
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-secondary/10">
                  <FileText className="h-8 w-8 text-secondary" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold">Tools for Hospitals</h1>
                  <p className="text-muted-foreground">Medical billing and compliance tools for healthcare providers</p>
                </div>
              </div>
            </div>

            {loading ? (
              <Card>
                <CardContent className="p-8">
                  <p className="text-center text-muted-foreground">Loading tools...</p>
                </CardContent>
              </Card>
            ) : tools.length === 0 ? (
              <Card>
                <CardContent className="p-8">
                  <p className="text-center text-muted-foreground">No tools available at the moment.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6">
                {tools.map((tool) => (
                  <Card key={tool.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <CardTitle className="text-2xl">{tool.name}</CardTitle>
                          {tool.description && (
                            <CardDescription className="text-base">
                              {tool.description}
                            </CardDescription>
                          )}
                          <div className="flex gap-2">
                            {tool.is_free ? (
                              <Badge variant="secondary" className="text-sm">Free Tool</Badge>
                            ) : (
                              <Badge variant="default" className="text-sm">Licensed</Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          {tool.is_free ? (
                            <div className="text-2xl font-bold text-secondary">Free</div>
                          ) : (
                            <div className="text-3xl font-bold text-primary">
                              ₹{tool.price.toLocaleString('en-IN')}
                              <span className="text-sm font-normal text-muted-foreground">/year</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-3">
                        <Button 
                          className="flex-1" 
                          onClick={() => handleAddToCart(tool)}
                        >
                          <ShoppingCart className="mr-2 h-4 w-4" />
                          Add to Cart
                        </Button>
                        <Link href={tool.route}>
                          <Button variant="outline">Preview</Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <Card className="bg-muted/30">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg">How to Purchase</h3>
                  <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
                    <li>Add tools to your cart</li>
                    <li>Review your cart and proceed to checkout</li>
                    <li>Pay the total amount via UPI and submit transaction ID</li>
                    <li>Admin will verify and approve within 24 hours</li>
                    <li>Access your tools for a full year</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </>
  );
}