import { useState, useEffect } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Info, MessageCircle } from "lucide-react";
import { getSettings, type OrganizationSettings } from "@/services/settingsService";

interface PaymentInstructionsProps {
  productTitle: string;
  productSlug: string;
  priceLabel: string;
}

export function PaymentInstructions({
  productTitle,
  productSlug,
  priceLabel,
}: PaymentInstructionsProps) {
  const [settings, setSettings] = useState<OrganizationSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    const data = await getSettings();
    setSettings(data);
    setLoading(false);
  }

  if (loading) {
    return (
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>Loading payment information...</AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert className="bg-accent/50">
      <Info className="h-4 w-4" />
      <AlertDescription>
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="font-semibold">How to Purchase:</p>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>
                {settings?.qr_code_url ? (
                  <>Scan the QR code below and pay <strong>{priceLabel}</strong></>
                ) : (
                  <>Pay <strong>{priceLabel}</strong> via UPI{settings?.upi_id ? `: ${settings.upi_id}` : ''}</>
                )}
              </li>
              <li>
                {settings?.whatsapp_number ? (
                  <>Send payment screenshot to WhatsApp: <strong>{settings.whatsapp_number}</strong></>
                ) : (
                  <>Send payment screenshot to our WhatsApp</>
                )}
              </li>
              <li>Mention product: <Badge variant="secondary">{productTitle}</Badge></li>
              <li>We will activate your license within 24 hours</li>
            </ol>
          </div>

          {settings?.payment_instructions && (
            <div className="text-sm text-muted-foreground border-t pt-2">
              <p>{settings.payment_instructions}</p>
            </div>
          )}

          {settings?.qr_code_url && (
            <div className="flex items-start gap-4 border-t pt-4">
              <div className="flex-shrink-0">
                <img 
                  src={settings.qr_code_url} 
                  alt="Payment QR Code" 
                  className="w-32 h-32 border rounded-lg bg-white p-2"
                />
              </div>
              <div className="space-y-2 text-sm">
                <p className="font-semibold">Scan to Pay</p>
                {settings.upi_id && (
                  <p className="text-muted-foreground">UPI ID: {settings.upi_id}</p>
                )}
                {settings.whatsapp_number && (
                  <a 
                    href={`https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-primary hover:underline"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Contact on WhatsApp
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </AlertDescription>
    </Alert>
  );
}