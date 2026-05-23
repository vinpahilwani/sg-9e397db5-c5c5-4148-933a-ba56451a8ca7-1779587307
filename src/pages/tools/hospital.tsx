import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Navigation } from "@/components/Navigation";
import { ToolAccessGuard } from "@/components/ToolAccessGuard";
import { useAuth } from "@/contexts/AuthContext";
import { SEO } from "@/components/SEO";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function HospitalToolPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [htmlContent, setHtmlContent] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadToolHTML();
  }, []);

  async function loadToolHTML() {
    try {
      const { data: tool } = await supabase
        .from("tools")
        .select("html_file_url")
        .eq("code", "hospital")
        .single();

      if (tool?.html_file_url) {
        const response = await fetch(tool.html_file_url);
        const html = await response.text();
        setHtmlContent(html);
      }
    } catch (error) {
      console.error("Error loading tool HTML:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SEO title="Hospital Tools - PGRT Tools Portal" />
      <Navigation />
      <ToolAccessGuard requiredTools={["hospital", "all"]}>
        <main className="min-h-screen bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : htmlContent ? (
              <div 
                className="tool-content"
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  Tool content not available yet. Please contact admin.
                </p>
              </div>
            )}
          </div>
        </main>
      </ToolAccessGuard>
    </>
  );
}