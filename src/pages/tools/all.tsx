import { ToolAccessGuard } from "@/components/ToolAccessGuard";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Globe } from "lucide-react";
import { useRouter } from "next/router";

export default function AllToolsPage() {
  const router = useRouter();

  return (
    <ToolAccessGuard requiredTool="all">
      <SEO title="All Tools Suite - PGRT Tools Portal" />
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard")}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              <h1 className="text-xl font-bold text-foreground">Complete Tools Suite</h1>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border-border min-h-[600px] flex items-center justify-center bg-muted/20">
            <CardContent className="text-center p-12">
              <h2 className="text-2xl font-bold mb-4">Master Suite Placeholder</h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                This is the main hub for users with the "all tools" license.
                You can build a unified interface here or link out to the specific tools.
              </p>
            </CardContent>
          </Card>
        </main>
      </div>
    </ToolAccessGuard>
  );
}