import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function FreeGstTool() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <>
      <SEO title="Free GST Calculator - PGRT Tools" />
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <h1 className="text-xl font-bold">PGRT Tools</h1>
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Free GST Calculator</CardTitle>
              <CardDescription>Compute GST amounts instantly</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-16 border-2 border-dashed border-border rounded-lg flex items-center justify-center text-muted-foreground bg-muted/20">
                [ Embed Free GST HTML Tool Here ]
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </>
  );
}