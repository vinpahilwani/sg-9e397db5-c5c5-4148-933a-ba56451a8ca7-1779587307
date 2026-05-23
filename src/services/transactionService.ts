import { supabase } from "@/lib/supabase";
import { CartItem } from "@/contexts/CartContext";

export interface Transaction {
  id: string;
  user_id: string;
  transaction_id: string;
  payment_method: string;
  amount: number;
  status: "pending" | "approved" | "rejected";
  cart_items: CartItem[];
  payment_proof_url?: string;
  user_gst_number?: string;
  rejection_reason?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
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

export async function approveTransaction(transactionId: string) {
  try {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) {
      return { success: false, error: "Not authenticated" };
    }

    // Get transaction details
    const { data: transaction, error: fetchError } = await supabase
      .from("transactions")
      .select("*")
      .eq("id", transactionId)
      .single();

    if (fetchError || !transaction) {
      return { success: false, error: "Transaction not found" };
    }

    // Update transaction status
    const { error: updateError } = await supabase
      .from("transactions")
      .update({
        status: "approved",
        reviewed_by: session.session.user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", transactionId);

    if (updateError) {
      console.error("Approve transaction error:", updateError);
      return { success: false, error: updateError.message };
    }

    // Create subscriptions for each cart item
    const cartItems = transaction.cart_items as CartItem[];
    const subscriptionPromises = cartItems.map((item) => {
      const validFrom = new Date();
      const validTill = new Date();
      validTill.setFullYear(validTill.getFullYear() + 1); // 1 year subscription

      return supabase.from("subscriptions").upsert({
        user_id: transaction.user_id,
        tool_id: item.tool_id,
        valid_from: validFrom.toISOString(),
        valid_till: validTill.toISOString(),
        is_active: true,
        transaction_id: transactionId,
      }, {
        onConflict: 'user_id,tool_id'
      });
    });

    const results = await Promise.all(subscriptionPromises);
    const failed = results.filter((r) => r.error);

    if (failed.length > 0) {
      console.error("Some subscriptions failed:", failed);
      return {
        success: false,
        error: `Failed to create ${failed.length} subscription(s): ${failed[0].error?.message}`,
      };
    }

    return { success: true };
  } catch (error: any) {
    console.error("Approve transaction error:", error);
    return { success: false, error: error.message };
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