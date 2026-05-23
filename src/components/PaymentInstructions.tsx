import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle } from "lucide-react";
import Image from "next/image";

interface PaymentInstructionsProps {
  productTitle: string;
  productSlug: string;
  priceLabel: string;
}

// Default WhatsApp number - admin should replace this
const WHATSAPP_NUMBER = "919876543210";

export function PaymentInstructions({ productTitle, productSlug, priceLabel }: PaymentInstructionsProps) {
  const whatsappMessage = encodeURIComponent(
    `Hi, I want to purchase ${productTitle} (${productSlug}) for ${priceLabel}. My email is: `
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  return (
    <Card className="mt-4 border-primary/20">
      <CardContent className="p-6 space-y-4">
        <h3 className="font-semibold text-lg">Purchase via UPI/QR Code</h3>
        
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0">
            <div className="w-48 h-48 bg-muted rounded-lg flex items-center justify-center border-2 border-dashed border-border">
              {/* Placeholder QR - admin should replace with actual QR image */}
              <Image
                src="/payment-qr-placeholder.png"
                alt="UPI Payment QR Code"
                width={192}
                height={192}
                className="rounded-lg"
                onError={(e) => {
                  // Fallback if image doesn't exist
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <div className="text-center text-sm text-muted-foreground p-4">
                <p>QR Code</p>
                <p className="text-xs mt-1">(Upload your QR image to /public/payment-qr-placeholder.png)</p>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-sm text-primary">Payment Instructions:</h4>
              <ol className="space-y-2 text-sm text-muted-foreground">
                <li><span className="font-semibold text-foreground">Step 1:</span> Scan the QR code using any UPI app (Google Pay, PhonePe, Paytm, etc.) and pay <span className="font-semibold text-foreground">{priceLabel}</span></li>
                <li><span className="font-semibold text-foreground">Step 2:</span> Take a screenshot of the successful payment confirmation</li>
                <li><span className="font-semibold text-foreground">Step 3:</span> Send the payment screenshot along with your email ID to us on WhatsApp</li>
                <li><span className="font-semibold text-foreground">Step 4:</span> We will activate your license within 2-4 hours and you can log in to access your tools</li>
              </ol>
            </div>

            <Button 
              className="w-full md:w-auto"
              onClick={() => window.open(whatsappUrl, "_blank")}
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Message us on WhatsApp
            </Button>

            <p className="text-xs text-muted-foreground">
              After payment verification, you'll receive an email confirmation. Then simply log in with your email to access the tools.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}