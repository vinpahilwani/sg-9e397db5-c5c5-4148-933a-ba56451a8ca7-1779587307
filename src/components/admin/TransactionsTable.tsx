import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Eye } from "lucide-react";

interface Transaction {
  id: string;
  user_email: string;
  transaction_id: string;
  amount: number;
  payment_method: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  screenshot_url?: string;
}

interface TransactionsTableProps {
  transactions: Transaction[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onView: (transaction: Transaction) => void;
}

export const TransactionsTable = memo(function TransactionsTable({ 
  transactions, 
  onApprove, 
  onReject, 
  onView 
}: TransactionsTableProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-secondary text-secondary-foreground">Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-muted">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium">User Email</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Transaction ID</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Amount</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Method</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Date</th>
            <th className="px-4 py-3 text-left text-sm font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {transactions.map((txn) => (
            <tr key={txn.id} className="hover:bg-muted/50">
              <td className="px-4 py-3 text-sm">{txn.user_email}</td>
              <td className="px-4 py-3 text-sm font-mono">{txn.transaction_id}</td>
              <td className="px-4 py-3 text-sm">₹{txn.amount}</td>
              <td className="px-4 py-3 text-sm">{txn.payment_method}</td>
              <td className="px-4 py-3 text-sm">{getStatusBadge(txn.status)}</td>
              <td className="px-4 py-3 text-sm">
                {new Date(txn.created_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-3 text-sm">
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onView(txn)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  {txn.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onApprove(txn.id)}
                      >
                        <CheckCircle className="h-4 w-4 text-secondary" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onReject(txn.id)}
                      >
                        <XCircle className="h-4 w-4 text-destructive" />
                      </Button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});