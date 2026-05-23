import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function ToolViewer() {
  const router = useRouter();
  const { code } = router.query;
  const [htmlContent, setHtmlContent] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (!code) return;

    const fetchToolHTML = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch tool details to get the HTML file URL
        const response = await fetch(`/api/get-tool-html?code=${code}`);
        
        if (!response.ok) {
          throw new Error("Tool not found or HTML file not available");
        }

        const data = await response.json();
        
        if (!data.html_file_url) {
          throw new Error("No HTML file uploaded for this tool");
        }

        // Fetch the actual HTML content from Supabase Storage
        const htmlResponse = await fetch(data.html_file_url);
        
        if (!htmlResponse.ok) {
          throw new Error("Failed to load HTML content");
        }

        const html = await htmlResponse.text();
        setHtmlContent(html);
      } catch (err) {
        console.error("Error loading tool HTML:", err);
        setError(err instanceof Error ? err.message : "Failed to load tool");
      } finally {
        setLoading(false);
      }
    };

    fetchToolHTML();
  }, [code]);

  if (loading) {
    return (
      <>
        <SEO title="Loading Tool..." />
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading tool...</p>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <SEO title="Error Loading Tool" />
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <Button 
              onClick={() => router.push("/dashboard")} 
              className="w-full mt-4"
            >
              Return to Dashboard
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO title={`Tool Viewer - ${code}`} />
      <div className="min-h-screen bg-background">
        <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
      </div>
    </>
  );
}