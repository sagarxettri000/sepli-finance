"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { StatusBadge } from "@/components/shared/Badges";
import { DataTable } from "@/components/ui/DataTable";
import { withdrawals as initialWithdrawals } from "@/mocks/withdrawals";
import { members } from "@/mocks/members";
import type { Withdrawal } from "@/types";

export default function WithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>(initialWithdrawals);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [selectedMember, setSelectedMember] = useState("");
  const [amount, setAmount] = useState("");
  const [withdrawalDate, setWithdrawalDate] = useState(() => (typeof window !== "undefined" ? new Date().toISOString().split("T")[0] : ""));
  const [reason, setReason] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [remarks, setRemarks] = useState("");
  const [amountError, setAmountError] = useState("");
  const [memberError, setMemberError] = useState("");

  const selectedMemberData = members.find((m) => m.id === selectedMember);
  const availableSavings = selectedMemberData?.totalSavings || 0;
  const requestedAmount = Number(amount) || 0;
  const exceedsSavings = requestedAmount > availableSavings;

  const handleSave = () => {
    let valid = true;
    if (!selectedMember) {
      setMemberError("Please select a member.");
      valid = false;
    } else {
      setMemberError("");
    }
    const amt = Number(amount);
    if (!amount || isNaN(amt) || amt <= 0) {
      setAmountError("Enter a valid positive amount.");
      valid = false;
    } else if (exceedsSavings) {
      setAmountError("Withdrawal amount exceeds available savings.");
      valid = false;
    } else {
      setAmountError("");
    }
    if (!valid) return;

    const member = members.find((m) => m.id === selectedMember);
    const newWithdrawal: Withdrawal = {
      id: `withdrawal-${withdrawals.length + 1}`,
      transactionId: `TXN-W${String(withdrawals.length + 1).padStart(4, "0")}`,
      memberId: selectedMember,
      memberName: member?.fullName || "",
      amount: amt,
      withdrawalDate,
      paymentMethod: paymentMethod as any,
      reason: reason || undefined,
      remarks: remarks || undefined,
      status: "completed",
    };
    setWithdrawals((prev) => [newWithdrawal, ...prev]);
    setDialogOpen(false);
    setSelectedMember("");
    setAmount("");
    setReason("");
    setRemarks("");
  };

  const columns = [
    { header: "Transaction ID", accessorKey: "transactionId" },
    { header: "Member", accessorKey: "memberName" },
    {
      header: "Amount",
      accessorKey: "amount",
      cell: ({ row }: any) => <span className="money-amount">{formatCurrency(row.original.amount)}</span>,
    },
    {
      header: "Withdrawal Date",
      accessorKey: "withdrawalDate",
      cell: ({ row }: any) => formatDate(row.original.withdrawalDate),
    },
    { header: "Payment Method", accessorKey: "paymentMethod" },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: any) => <StatusBadge status={row.original.status} />,
    },
    {
      header: "Actions",
      id: "actions",
      cell: () => <Button variant="ghost" size="sm">View</Button>,
    },
  ];

  return (
    <AppShell title="Withdrawals" description="Manage member withdrawals.">
      <PageContainer>
        <div className="p-6 space-y-4">
          <PageHeader title="Withdrawals" description="Manage member withdrawals.">
            <Button variant="primary" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" /> Record Withdrawal
            </Button>
          </PageHeader>

          <DataTable columns={columns} data={withdrawals} pageSize={10} searchPlaceholder="Search withdrawals..." />

          <Dialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            title="Record Withdrawal"
            description="Enter withdrawal details."
            footer={
              <>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button variant="primary" onClick={handleSave} disabled={exceedsSavings && requestedAmount > 0}>
                  Save Withdrawal
                </Button>
              </>
            }
          >
            <div className="space-y-4">
              <Select
                label="Select Member *"
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                options={[{ value: "", label: "Select a member" }, ...members.map((m) => ({ value: m.id, label: `${m.fullName} (${m.memberId})` }))]}
                error={memberError}
              />

              {selectedMemberData && (
                <div className="rounded-md bg-muted p-3">
                  <p className="text-xs text-secondary-text">Available Savings</p>
                  <p className="text-lg font-semibold money-amount">{formatCurrency(availableSavings)}</p>
                </div>
              )}

              <Input
                label="Withdrawal Amount *"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                error={amountError}
              />

              {exceedsSavings && requestedAmount > 0 && (
                <div className="rounded-md bg-danger/10 border border-danger/30 px-3 py-2 text-sm text-danger">
                  Warning: Requested amount exceeds available savings.
                </div>
              )}

              <Input
                label="Withdrawal Date"
                type="date"
                value={withdrawalDate}
                onChange={(e) => setWithdrawalDate(e.target.value)}
              />

              <Input
                label="Reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for withdrawal"
              />

              <Select
                label="Payment Method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                options={[
                  { value: "cash", label: "Cash" },
                  { value: "bank_transfer", label: "Bank Transfer" },
                  { value: "other", label: "Other" },
                ]}
              />

              <div>
                <label className="block text-sm font-medium text-main-text mb-1.5">Remarks (optional)</label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={3}
                />
              </div>
            </div>
          </Dialog>
        </div>
      </PageContainer>
    </AppShell>
  );
}