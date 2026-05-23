import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { SEO } from "@/components/SEO";
import { Navigation } from "@/components/Navigation";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, ShoppingCart, ArrowRight } from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, removeFromCart, subtotal, cgstAmount, sgstAmount, igstAmount, totalAmount, itemCount, isGujarat } = useCart();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !user) {
      router.push("/login?redirect=/cart");
    }
  }, [user, router, mounted]);

  if (!mounted || !user) {
    return null;
  }

  return (
    <>
      <SEO
        title="Shopping Cart - PGRT Tools"
        description="Review your selected tools and proceed to checkout"
      />
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Shopping Cart</h1>
            <p className="text-muted-foreground">
              {itemCount === 0 ? "Your cart is empty" : `${itemCount} ${itemCount === 1 ? "item" : "items"} in cart`}
            </p>
          </div>

          {items.length === 0 ? (
            <Card className="p-12 text-center">
              <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
              <p className="text-muted-foreground mb-6">Browse our tools and add items to get started</p>
              <Button asChild>
                <Link href="/dashboard">Browse Tools</Link>
              </Button>
            </Card>
          ) : (
            <div className="space-y-6">
              <Card className="divide-y">
                {items.map((item) => (
                  <div key={item.tool_id} className="p-6 flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{item.tool_name}</h3>
                        <Badge variant="outline">{item.category}</Badge>
                      </div>
                      <code className="text-xs text-muted-foreground">{item.tool_code}</code>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        {item.is_free ? (
                          <span className="text-lg font-semibold text-primary">Free</span>
                        ) : (
                          <span className="text-lg font-semibold">₹{item.price.toLocaleString("en-IN")}</span>
                        )}
                        <p className="text-xs text-muted-foreground">per year</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFromCart(item.tool_id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </Card>

              <Card className="p-6">
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  {isGujarat ? (
                    <>
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span>CGST (9%)</span>
                        <span>₹{cgstAmount.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span>SGST (9%)</span>
                        <span>₹{sgstAmount.toLocaleString("en-IN")}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>IGST (18%)</span>
                      <span>₹{igstAmount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="border-t pt-3 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">Total Amount</h3>
                      <p className="text-sm text-muted-foreground">Annual subscription fee</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold">₹{totalAmount.toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                </div>
                <Button className="w-full" size="lg" asChild>
                  <Link href="/checkout">
                    Proceed to Checkout
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </Card>
            </div>
          )}
        </main>
      </div>
    </>
  );
}