import type { NextApiRequest, NextApiResponse } from "next";
import { supabase } from "@/lib/supabase";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { code } = req.query;

  if (!code || typeof code !== "string") {
    return res.status(400).json({ error: "Tool code is required" });
  }

  try {
    const { data: tool, error } = await supabase
      .from("tools")
      .select("id, code, name, html_file_url")
      .eq("code", code)
      .single();

    if (error || !tool) {
      return res.status(404).json({ error: "Tool not found" });
    }

    if (!tool.html_file_url) {
      return res.status(404).json({ error: "No HTML file uploaded for this tool" });
    }

    return res.status(200).json({
      id: tool.id,
      code: tool.code,
      name: tool.name,
      html_file_url: tool.html_file_url,
    });
  } catch (error) {
    console.error("Error fetching tool HTML:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}