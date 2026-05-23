import { supabase } from "@/lib/supabase";
import { CartItem } from "@/contexts/CartContext";

export interface Transaction {
  id: string;
  user_id: string;
  user_email?: string;
  transaction_id: string;
  amount: number;
  payment_method: string;
  status: "pending" | "approved" | "rejected";
  cart_items: any[];
  screenshot_url?: string;
  rejection_reason?: string;
  reviewed_at?: string;
  created_at: string;
}

export interface TransactionWithUser extends Transaction {
  user_email?: string;
  user_name?: string;
}

export async function submitTransaction(data: {
  transactionId: string;
  paymentMethod: string;
  amount: number;
  cartItems: CartItem[];
  paymentProofUrl?: string;
  userGstNumber?: string;
  mobile?: string;
  isGujarat?: boolean;
}) {
  try {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      return { success: false, error: "Not authenticated" };
    }

    const { data: result, error } = await supabase
      .from("transactions")
      .insert({
        user_id: session.session.user.id,
        user_email: session.session.user.email,
        transaction_id: data.transactionId,
        payment_method: data.paymentMethod,
        amount: data.amount,
        cart_items: data.cartItems,
        payment_proof_url: data.paymentProofUrl,
        user_gst_number: data.userGstNumber,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      console.error("Submit transaction error:", error);
      return { success: false, error: error.message };
    }

    return { success: true, data: result };
  } catch (error: any) {
    console.error("Submit transaction error:", error);
    return { success: false, error: error.message };
  }
}

export async function getUserTransactions() {
  try {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      return { success: false, error: "Not authenticated" };
    }

    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", session.session.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Get transactions error:", error);
      return { success: false, error: error.message };
    }

    return { success: true, data: data as Transaction[] };
  } catch (error: any) {
    console.error("Get transactions error:", error);
    return { success: false, error: error.message };
  }
}

export async function getAllTransactions() {
  try {
    // Fetch all transactions with user_email already stored
    const { data: transactions, error } = await supabase
      .from("transactions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Get all transactions error:", error);
      return { success: false, error: error.message };
    }

    if (!transactions || transactions.length === 0) {
      return { success: true, data: [] };
    }

    // Transform data to match expected interface
    const transactionsWithUser = transactions.map((t: any) => ({
      ...t,
      user_email: t.user_email || "Unknown",
      user_name: null,
    }));

    return { success: true, data: transactionsWithUser as TransactionWithUser[] };
  } catch (error: any) {
    console.error("Get all transactions error:", error);
    return { success: false, error: error.message };
  }
}

export async function approveTransaction(transactionId: string): Promise<{ success: boolean; message?: string }> {
  try {
    const { data: transaction, error: txnError } = await supabase
      .from("transactions")
      .select("*, cart_items")
      .eq("id", transactionId)
      .single();

    if (txnError || !transaction) {
      return { success: false, message: "Transaction not found" };
    }

    if (transaction.status !== "pending") {
      return { success: false, message: "Transaction already processed" };
    }

    const validTill = new Date();
    validTill.setFullYear(validTill.getFullYear() + 1);

    const subscriptions = transaction.cart_items.map((item: any) => ({
      user_id: transaction.user_id,
      tool_id: item.tool_id,
      transaction_id: transactionId,
      valid_till: validTill.toISOString(),
      is_active: true,
    }));

    const { error: subsError } = await supabase
      .from("subscriptions")
      .insert(subscriptions);

    if (subsError) {
      console.error("Subscription creation error:", subsError);
      return { success: false, message: "Failed to create subscriptions" };
    }

    const { error: updateError } = await supabase
      .from("transactions")
      .update({
        status: "approved",
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", transactionId);

    if (updateError) {
      return { success: false, message: "Failed to update transaction" };
    }

    return { success: true, message: "Transaction approved and subscriptions activated" };
  } catch (err: any) {
    console.error("Approval error:", err);
    return { success: false, message: err.message || "Failed to approve transaction" };
  }
}

export async function rejectTransaction(transactionId: string, reason: string) {
  try {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      return { success: false, error: "Not authenticated" };
    }

    const { error } = await supabase
      .from("transactions")
      .update({
        status: "rejected",
        rejection_reason: reason,
        reviewed_by: session.session.user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", transactionId);

    if (error) {
      console.error("Reject transaction error:", error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error: any) {
    console.error("Reject transaction error:", error);
    return { success: false, error: error.message };
  }
}