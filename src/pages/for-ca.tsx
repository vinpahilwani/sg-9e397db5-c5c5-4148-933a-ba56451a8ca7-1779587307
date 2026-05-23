import { useEffect, useState } from "react";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getPublicToolsByCategory, type PublicTool } from "@/services/publicToolsService";
import { Calculator, ArrowRight } from "lucide-react";

export default function ForCAPage() {
  const [tools, setTools] = useState<PublicTool[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTools();
  }, []);

  async function loadTools() {
    const data = await getPublicToolsByCategory("ca");
    setTools(data);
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
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Calculator className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold">Tools for Chartered Accountants</h1>
                  <p className="text-muted-foreground">Professional compliance tools designed for CAs</p>
                </div>
              </div>
            </div>

            {loading ? (
              <Card>
                <CardContent className="p-8">
                  <p className="text-center text-muted-foreground">Loading tools...</p>
                </CardContent>
              </Card>
            ) : tools.length === 0 ? (
              <Card>
                <CardContent className="p-8">
                  <p className="text-center text-muted-foreground">No tools available at the moment.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6">
                {tools.map((tool) => (
                  <Card key={tool.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <CardTitle className="text-2xl">{tool.name}</CardTitle>
                          {tool.description && (
                            <CardDescription className="text-base">
                              {tool.description}
                            </CardDescription>
                          )}
                          <div className="flex gap-2">
                            {tool.is_free ? (
                              <Badge variant="secondary" className="text-sm">Free Tool</Badge>
                            ) : (
                              <Badge variant="default" className="text-sm">Licensed</Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          {tool.is_free ? (
                            <div className="text-2xl font-bold text-secondary">Free</div>
                          ) : (
                            <div className="text-3xl font-bold text-primary">
                              ₹{tool.price.toLocaleString('en-IN')}
                              <span className="text-sm font-normal text-muted-foreground">/year</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-3">
                        {tool.is_free ? (
                          <Link href={tool.route} className="flex-1">
                            <Button className="w-full">
                              Try Free Tool
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </Link>
                        ) : (
                          <>
                            <Link href="/login" className="flex-1">
                              <Button className="w-full">
                                Purchase & Access
                                <ArrowRight className="ml-2 h-4 w-4" />
                              </Button>
                            </Link>
                            <Link href={tool.route}>
                              <Button variant="outline">Preview</Button>
                            </Link>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <Card className="bg-muted/30">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg">How to Purchase</h3>
                  <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
                    <li>Select the tools you need from above</li>
                    <li>Click "Purchase & Access" to create an account or login</li>
                    <li>Complete payment via UPI and send confirmation on WhatsApp</li>
                    <li>Admin will activate your license within 24 hours</li>
                    <li>Access your tools for a full year</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </>
  );
}