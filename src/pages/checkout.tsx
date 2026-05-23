import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { SEO } from "@/components/SEO";
import { Navigation } from "@/components/Navigation";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { submitTransaction } from "@/services/transactionService";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle2, Upload } from "lucide-react";
import Image from "next/image";

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, subtotal, cgstAmount, sgstAmount, igstAmount, totalAmount, itemCount, isGujarat, setIsGujarat, clearCart } = useCart();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [paymentProof, setPaymentProof] = useState("");
  const [userGstNumber, setUserGstNumber] = useState("");
  const [mobile, setMobile] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !user) {
      router.push("/login?redirect=/checkout");
    }
    if (mounted && items.length === 0 && !isSuccess) {
      router.push("/cart");
    }
  }, [user, items, router, mounted, isSuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!transactionId.trim()) {
      toast({
        title: "Error",
        description: "Please enter your transaction ID",
        variant: "destructive",
      });
      return;
    }

    if (!mobile.trim()) {
      toast({
        title: "Error",
        description: "Please enter your mobile number",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    const result = await submitTransaction({
      transactionId: transactionId.trim(),
      paymentMethod: "upi",
      amount: totalAmount,
      cartItems: items,
      paymentProofUrl: paymentProof.trim() || undefined,
      userGstNumber: userGstNumber.trim() || undefined,
      mobile: mobile.trim(),
      isGujarat: isGujarat,
    });

    setIsSubmitting(false);

    if (result.success) {
      setIsSuccess(true);
      clearCart();
      toast({
        title: "Transaction Submitted",
        description: "Your payment is being reviewed. You'll receive access once approved.",
      });
    } else {
      toast({
        title: "Submission Failed",
        description: result.error || "Failed to submit transaction",
        variant: "destructive",
      });
    }
  };

  if (!mounted || !user) {
    return null;
  }

  if (isSuccess) {
    return (
      <>
        <SEO title="Payment Submitted - PGRT Tools" />
        <div className="min-h-screen bg-background">
          <Navigation />
          <main className="container mx-auto px-4 py-16 max-w-2xl">
            <Card className="p-12 text-center">
              <CheckCircle2 className="w-20 h-20 mx-auto mb-6 text-primary" />
              <h1 className="text-3xl font-bold mb-4">Payment Submitted Successfully!</h1>
              <p className="text-muted-foreground mb-8 text-lg">
                Your transaction is being reviewed by our team. You'll receive access to your tools once the payment is verified and approved.
              </p>
              <div className="space-y-3">
                <Button asChild className="w-full" size="lg">
                  <Link href="/dashboard">Go to Dashboard</Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/dashboard">View My Transactions</Link>
                </Button>
              </div>
            </Card>
          </main>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title="Checkout - PGRT Tools"
        description="Complete your purchase and get instant access to professional tools"
      />
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="container mx-auto px-4 py-8 max-w-4xl">
          <Button variant="ghost" asChild className="mb-6">
            <Link href="/cart">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Cart
            </Link>
          </Button>

          <h1 className="text-3xl font-bold mb-8">Checkout</h1>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Order Summary */}
            <div>
              <Card className="p-6 mb-6">
                <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
                <div className="space-y-3 mb-4">
                  {items.map((item) => (
                    <div key={item.tool_id} className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-medium">{item.tool_name}</p>
                        <Badge variant="outline" className="mt-1">{item.category}</Badge>
                      </div>
                      <p className="font-semibold">
                        {item.is_free ? "Free" : `₹${item.price.toLocaleString("en-IN")}`}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  {isGujarat ? (
                    <>
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>CGST (9%)</span>
                        <span>₹{cgstAmount.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>SGST (9%)</span>
                        <span>₹{sgstAmount.toLocaleString("en-IN")}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>IGST (18%)</span>
                      <span>₹{igstAmount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-2 border-t">
                    <p className="text-lg font-semibold">Total</p>
                    <p className="text-2xl font-bold">₹{totalAmount.toLocaleString("en-IN")}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">Annual subscription</p>
                </div>
              </Card>

              {/* Payment Instructions */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">Payment Instructions</h2>
                <div className="space-y-4">
                  <div>
                    <p className="font-medium mb-2">1. Scan QR Code or Use UPI ID</p>
                    <div className="bg-muted rounded-lg p-4 mb-2">
                      <Image
                        src="/payment-qr-placeholder.png"
                        alt="Payment QR Code"
                        width={200}
                        height={200}
                        className="mx-auto"
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      UPI ID: <code className="bg-muted px-2 py-1 rounded">payment@pgrt</code>
                    </p>
                  </div>
                  <div>
                    <p className="font-medium mb-2">2. Pay the exact amount</p>
                    <p className="text-2xl font-bold text-primary">₹{totalAmount.toLocaleString("en-IN")}</p>
                  </div>
                  <div>
                    <p className="font-medium mb-2">3. Note your Transaction ID</p>
                    <p className="text-sm text-muted-foreground">
                      You'll receive a transaction ID/UTR number after successful payment
                    </p>
                  </div>
                  <div>
                    <p className="font-medium mb-2">4. Submit details below</p>
                    <p className="text-sm text-muted-foreground">
                      Enter the transaction ID and optionally attach payment proof
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Transaction Form */}
            <div>
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">Submit Payment Details</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="mobile">
                      Mobile Number <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="mobile"
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98765 43210"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="state">
                      State <span className="text-destructive">*</span>
                    </Label>
                    <select
                      id="state"
                      value={isGujarat ? "gujarat" : "other"}
                      onChange={(e) => setIsGujarat(e.target.value === "gujarat")}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      required
                    >
                      <option value="gujarat">Gujarat</option>
                      <option value="other">Other State</option>
                    </select>
                    <p className="text-xs text-muted-foreground">
                      GST calculation: Gujarat (CGST+SGST), Other states (IGST)
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gst-number">
                      GST Number (Optional)
                    </Label>
                    <Input
                      id="gst-number"
                      value={userGstNumber}
                      onChange={(e) => setUserGstNumber(e.target.value)}
                      placeholder="22AAAAA0000A1Z5"
                      maxLength={15}
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter your GST number if you want GST invoice
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="transaction-id">
                      Transaction ID / UTR Number <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="transaction-id"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="Enter your UPI transaction ID"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      12-digit UPI reference number from your payment app
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="payment-proof">
                      Payment Screenshot URL (Optional)
                    </Label>
                    <Input
                      id="payment-proof"
                      value={paymentProof}
                      onChange={(e) => setPaymentProof(e.target.value)}
                      placeholder="https://example.com/screenshot.png"
                      type="url"
                    />
                    <p className="text-xs text-muted-foreground">
                      Upload your screenshot to a service like Imgur and paste the link
                    </p>
                  </div>

                  <Alert>
                    <AlertDescription>
                      Your transaction will be reviewed by our team. You'll receive access to the tools within 24 hours after approval.
                    </AlertDescription>
                  </Alert>

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Submitting..." : "Submit Transaction"}
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}