import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Navigation } from "@/components/Navigation";
import { ToolAccessGuard } from "@/components/ToolAccessGuard";
import { SEO } from "@/components/SEO";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function HospitalToolPage() {
  const router = useRouter();
  const [toolId, setToolId] = useState<string | null>(null);
  const [toolName, setToolName] = useState<string>("");
  const [htmlContent, setHtmlContent] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTool();
  }, []);

  async function loadTool() {
    try {
      // Get the tool by code
      const { data: tool, error } = await supabase
        .from("tools")
        .select("id, name, html_file_url")
        .eq("code", "hospital")
        .single();

      if (error) throw error;

      if (tool) {
        setToolId(tool.id);
        setToolName(tool.name);
        
        if (tool.html_file_url) {
          const response = await fetch(tool.html_file_url);
          const html = await response.text();
          setHtmlContent(html);
        }
      }
    } catch (error) {
      console.error("Error loading tool:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !toolId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <SEO title={`${toolName} - PGRT Tools Portal`} />
      <Navigation />
      <ToolAccessGuard toolId={toolId} toolName={toolName}>
        <main className="min-h-screen bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {htmlContent ? (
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