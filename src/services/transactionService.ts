import { supabase } from "@/lib/supabase";

export interface Transaction {
  id: string;
  created_at: string;
  name: string;
  email: string;
  mobile: string;
  tools_selected: string;
  subtotal: number;
  gst_amount: number;
  total_amount: number;
  transaction_id: string | null;
  status: "pending" | "approved" | "rejected";
  admin_notes: string | null;
  screenshot_url: string | null;
}

/**
 * Create a new transaction (purchase request)
 */
export async function createTransaction(
  transaction: Omit<Transaction, "id" | "created_at">
): Promise<Transaction | null> {
  try {
    const { data, error } = await supabase
      .from("transactions")
      .insert(transaction)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error creating transaction:", error);
    return null;
  }
}

/**
 * Get all transactions (admin view)
 */
export async function getAllTransactions(statusFilter?: string): Promise<Transaction[]> {
  try {
    let query = supabase
      .from("transactions")
      .select("*")
      .order("created_at", { ascending: false });

    if (statusFilter) {
      query = query.eq("status", statusFilter);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return [];
  }
}

/**
 * Get a single transaction by ID
 */
export async function getTransactionById(id: string): Promise<Transaction | null> {
  try {
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error fetching transaction:", error);
    return null;
  }
}

/**
 * Get user's transactions
 */
export async function getUserTransactions(email: string): Promise<Transaction[]> {
  try {
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("email", email)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching user transactions:", error);
    return [];
  }
}

/**
 * Update transaction status and notes (admin action)
 */
export async function updateTransaction(
  id: string,
  updates: Partial<Transaction>
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("transactions")
      .update(updates)
      .eq("id", id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error updating transaction:", error);
    return false;
  }
}

/**
 * Upload payment screenshot
 */
export async function uploadPaymentScreenshot(file: File, transactionId: string): Promise<string | null> {
  try {
    const fileExt = file.name.split(".").pop();
    const fileName = `transaction-${transactionId}-${Date.now()}.${fileExt}`;
    const filePath = `payment-screenshots/${fileName}`;

    const { data, error } = await supabase.storage
      .from("public")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) throw error;

    const { data: urlData } = supabase.storage
      .from("public")
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  } catch (error) {
    console.error("Error uploading screenshot:", error);
    return null;
  }
}