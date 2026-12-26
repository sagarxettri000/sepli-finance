"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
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
import { deposits as initialDeposits } from "@/mocks/deposits";
import { members } from "@/mocks/members";
import type { Deposit } from "@/types";

export default function DepositsPage() {
  const [deposits, setDeposits] = useState<Deposit[]>(initialDeposits);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Form state
  const [selectedMember, setSelectedMember] = useState("");
  const [amount, setAmount] = useState("");
  const [depositDate, setDepositDate] = useState(() => (typeof window !== "undefined" ? new Date().toISOString().split("T")[0] : ""));
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [remarks, setRemarks] = useState("");
  const [amountError, setAmountError] = useState("");
  const [memberError, setMemberError] = useState("");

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
    } else {
      setAmountError("");
    }
    if (!valid) return;

    const member = members.find((m) => m.id === selectedMember);
    const newDeposit: Deposit = {
      id: `deposit-${deposits.length + 1}`,
      transactionId: `TXN-D${String(deposits.length + 1).padStart(4, "0")}`,
      memberId: selectedMember,
      memberName: member?.fullName || "",
      amount: amt,
      depositDate,
      paymentMethod: paymentMethod as any,
      referenceNumber: referenceNumber || undefined,
      remarks: remarks || undefined,
      status: "completed",
    };
    setDeposits((prev) => [newDeposit, ...prev]);
    setDialogOpen(false);
    setSelectedMember("");
    setAmount("");
    setReferenceNumber("");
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
      header: "Deposit Date",
      accessorKey: "depositDate",
      cell: ({ row }: any) => formatDate(row.original.depositDate),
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
      cell: () => (
        <Button variant="ghost" size="sm">View</Button>
      ),
    },
  ];

  return (
    <AppShell title="Deposits" description="Manage member deposits.">
      <PageContainer>
        <div className="p-6 space-y-4">
          <PageHeader title="Deposits" description="Manage member deposits.">
            <Button variant="primary" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" /> Record Deposit
            </Button>
          </PageHeader>

          <DataTable columns={columns} data={deposits} pageSize={10} searchPlaceholder="Search deposits..." />

          <Dialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            title="Record Deposit"
            description="Enter deposit details."
            footer={
              <>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button variant="primary" onClick={handleSave}>Save Deposit</Button>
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

              <Input
                label="Deposit Amount *"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                error={amountError}
              />

              <Input
                label="Deposit Date"
                type="date"
                value={depositDate}
                onChange={(e) => setDepositDate(e.target.value)}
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

              <Input
                label="Reference Number (optional)"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="REF-001"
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