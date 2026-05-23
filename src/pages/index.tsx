import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, FileText, Building2, Plane, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <>
      <SEO 
        title="PGRT Tools Portal - Compliance Tools for Professionals"
        description="Professional compliance tools for CAs, hospitals, hotels, and NRIs. Yearly access via simple UPI payment."
      />
      <Navigation />
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="container py-20">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <h1 className="text-5xl font-bold">
              Professional Compliance Tools for Every Industry
            </h1>
            <p className="text-xl text-muted-foreground">
              Access specialized calculators, generators, and utilities designed for Chartered Accountants, 
              Hospitals, Hotels, and NRIs. Pay once, use for a full year.
            </p>
            <div className="flex justify-center gap-4 pt-4">
              <Link href="/login">
                <Button size="lg">
                  Login to Tools
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="#categories">
                <Button size="lg" variant="outline">
                  View All Categories
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section id="categories" className="container py-16">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Choose Your Category</h2>
              <p className="text-muted-foreground">
                Select the tools that match your professional needs
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <Calculator className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle>For Chartered Accountants</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        GST, TDS, ITR tools and calculators
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link href="/for-ca">
                    <Button className="w-full">
                      View CA Tools & Pricing
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-lg bg-secondary/10">
                      <FileText className="h-6 w-6 text-secondary" />
                    </div>
                    <div>
                      <CardTitle>For Hospitals</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Medical billing and compliance tools
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link href="/for-hospitals">
                    <Button className="w-full">
                      View Hospital Tools & Pricing
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-lg bg-accent/30">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle>For Hotels</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Hospitality billing and GST tools
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link href="/for-hotels">
                    <Button className="w-full">
                      View Hotel Tools & Pricing
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <Plane className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle>For NRIs</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        NRI taxation and ITR filing tools
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link href="/for-nri">
                    <Button className="w-full">
                      View NRI Tools & Pricing
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="container py-16 bg-muted/30">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">How It Works</h2>
              <p className="text-muted-foreground">
                Simple payment process, instant access
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center mx-auto text-xl">
                  1
                </div>
                <h3 className="font-semibold">Choose Your Tools</h3>
                <p className="text-sm text-muted-foreground">
                  Browse category pages and select the tools you need
                </p>
              </div>

              <div className="text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center mx-auto text-xl">
                  2
                </div>
                <h3 className="font-semibold">Pay via UPI</h3>
                <p className="text-sm text-muted-foreground">
                  Scan QR code, pay, and send confirmation on WhatsApp
                </p>
              </div>

              <div className="text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center mx-auto text-xl">
                  3
                </div>
                <h3 className="font-semibold">Start Using</h3>
                <p className="text-sm text-muted-foreground">
                  Login with your email and access your tools for 1 year
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}