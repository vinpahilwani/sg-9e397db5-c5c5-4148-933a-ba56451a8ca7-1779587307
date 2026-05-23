import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Database, Key, Play, Link as LinkIcon } from "lucide-react";
import { useRouter } from "next/router";

export default function InstructionsPage() {
  const router = useRouter();

  return (
    <>
      <SEO title="Instructions - PGRT Tools Portal" />
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-2xl font-bold text-foreground">System Integration Guide</h1>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                1. Supabase Database Setup
              </CardTitle>
              <CardDescription>Run this SQL in your Supabase SQL Editor to create the required tables</CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm">
{`-- Create the licenses table
CREATE TABLE licenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  license_key TEXT NOT NULL UNIQUE,
  tools TEXT[] NOT NULL, -- e.g., '{"ca"}', '{"hospital", "hotel"}', '{"all"}'
  valid_till TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Setup Row Level Security (RLS)
ALTER TABLE licenses ENABLE ROW LEVEL SECURITY;

-- Users can read their own licenses based on email
CREATE POLICY "Users can view their own licenses" ON licenses
  FOR SELECT USING (
    auth.jwt() ->> 'email' = email
  );

-- Service role (API) can insert/update everything (for Zapier/Make syncing)
CREATE POLICY "Service role has full access" ON licenses
  FOR ALL USING (
    auth.role() = 'service_role'
  );`}
              </pre>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LinkIcon className="h-5 w-5 text-primary" />
                2. Gumroad → Zapier/Make → Google Sheets Setup
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-foreground/80">
              <h3 className="font-semibold text-foreground">Google Sheet Structure</h3>
              <p>Create a Google Sheet named "PGRT_Licenses" with exactly these column headers:</p>
              <ul className="list-disc pl-5 mb-4">
                <li><code>email</code></li>
                <li><code>license_key</code></li>
                <li><code>tools</code> (Format as JSON array string: <code>["ca"]</code>, <code>["hotel", "hospital"]</code>, or <code>["all"]</code>)</li>
                <li><code>valid_till</code> (ISO Date string: <code>2027-05-23T00:00:00Z</code>)</li>
                <li><code>status</code> (Default to <code>active</code>)</li>
              </ul>

              <h3 className="font-semibold text-foreground">Zapier/Make Flow</h3>
              <ol className="list-decimal pl-5 space-y-2">
                <li><strong>Trigger:</strong> Gumroad "New Sale"</li>
                <li><strong>Action 1:</strong> Generate a unique License Key (e.g., using a random string generator step)</li>
                <li><strong>Action 2:</strong> Calculate Expiry Date (Current Date + 1 Year)</li>
                <li><strong>Action 3:</strong> Map the Gumroad Product Name to the correct tools array (e.g., if Product = "PGRT CA Tool", output <code>["ca"]</code>)</li>
                <li><strong>Action 4:</strong> Google Sheets "Create Spreadsheet Row" with the gathered data</li>
              </ol>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Play className="h-5 w-5 text-primary" />
                3. Google Sheets → Supabase Sync
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-foreground/80">
              <p>To fully automate, you should add one final step to your Zapier/Make flow:</p>
              <p><strong>Action 5:</strong> Make an HTTP Request to Supabase to insert/upsert the row directly into the <code>licenses</code> table.</p>
              
              <div className="bg-muted p-4 rounded-md text-sm mt-2">
                <p><strong>URL:</strong> <code>https://[PROJECT_ID].supabase.co/rest/v1/licenses?on_conflict=license_key</code></p>
                <p><strong>Method:</strong> POST</p>
                <p><strong>Headers:</strong></p>
                <ul className="pl-4">
                  <li>apikey: <code>[YOUR_SUPABASE_SERVICE_ROLE_KEY]</code></li>
                  <li>Authorization: <code>Bearer [YOUR_SUPABASE_SERVICE_ROLE_KEY]</code></li>
                  <li>Content-Type: <code>application/json</code></li>
                  <li>Prefer: <code>resolution=merge-duplicates</code></li>
                </ul>
                <p className="mt-2"><strong>Body:</strong></p>
                <pre>{`{
  "email": "customer@email.com",
  "license_key": "PGRT-XYZ-123",
  "tools": ["ca"],
  "valid_till": "2027-05-23T00:00:00Z",
  "status": "active"
}`}</pre>
              </div>

              <div className="mt-4 p-4 border border-secondary bg-secondary/5 rounded-md">
                <h4 className="font-semibold text-secondary flex items-center gap-2">
                  <Key className="h-4 w-4" /> Important Security Note
                </h4>
                <p className="text-sm mt-1">
                  Always use the <strong>service_role</strong> key for the Zapier HTTP request, never the anon key. This allows the webhook to bypass RLS policies and insert data directly.
                </p>
              </div>
            </CardContent>
          </Card>

        </main>
      </div>
    </>
  );
}