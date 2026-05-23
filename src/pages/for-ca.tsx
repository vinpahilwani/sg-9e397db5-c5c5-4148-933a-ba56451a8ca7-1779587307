import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PaymentInstructions } from "@/components/PaymentInstructions";
import { getProductsByCategory } from "@/services/productService";
import type { Product } from "@/types";

export default function ForCAPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    const data = await getProductsByCategory("ca");
    setProducts(data);
    setLoading(false);
  }

  return (
    <>
      <SEO 
        title="For Chartered Accountants - PGRT Tools Portal"
        description="Professional compliance tools for Chartered Accountants. GST, TDS, ITR, and more."
      />
      <Navigation />
      <div className="min-h-screen bg-background">
        <main className="container py-12">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl font-bold">Tools for Chartered Accountants</h1>
              <p className="text-lg text-muted-foreground">
                Professional compliance tools designed specifically for CAs. Get yearly access to our comprehensive suite of calculators, generators, and utilities.
              </p>
            </div>

            {loading ? (
              <Card>
                <CardContent className="p-8">
                  <p className="text-center text-muted-foreground">Loading products...</p>
                </CardContent>
              </Card>
            ) : products.length === 0 ? (
              <Card>
                <CardContent className="p-8">
                  <p className="text-center text-muted-foreground">No products available at the moment.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-8">
                {products.map((product) => (
                  <Card key={product.id}>
                    <CardHeader>
                      <CardTitle>{product.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-muted-foreground">{product.description}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-primary">{product.price_label}</span>
                      </div>
                      
                      <PaymentInstructions 
                        productTitle={product.title}
                        productSlug={product.slug}
                        priceLabel={product.price_label}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}