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
import { repayments as initialRepayments } from "@/mocks/repayments";
import { loans } from "@/mocks/loans";
import type { Repayment } from "@/types";

export default function RepaymentsPage() {
  const [repayments, setRepayments] = useState<Repayment[]>(initialRepayments);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [selectedLoan, setSelectedLoan] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [principalAllocation, setPrincipalAllocation] = useState("");
  const [interestAllocation, setInterestAllocation] = useState("");
  const [paymentDate, setPaymentDate] = useState(() => (typeof window !== "undefined" ? new Date().toISOString().split("T")[0] : ""));
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [remarks, setRemarks] = useState("");

  const selectedLoanData = loans.find((l) => l.id === selectedLoan);
  const totalPayment = Number(paymentAmount) || 0;
  const principalAlloc = Number(principalAllocation) || 0;
  const interestAlloc = Number(interestAllocation) || 0;
  const remainingBalance = selectedLoanData
    ? selectedLoanData.outstandingPrincipal + selectedLoanData.outstandingInterest - totalPayment
    : 0;

  const handleSave = () => {
    if (!selectedLoan || !paymentAmount) return;
    const loan = loans.find((l) => l.id === selectedLoan);
    const newRepayment: Repayment = {
      id: `repayment-${repayments.length + 1}`,
      repaymentId: `REP-${String(repayments.length + 1).padStart(4, "0")}`,
      loanId: selectedLoan,
      memberId: loan?.memberId || "",
      memberName: loan?.memberName || "",
      totalPayment: totalPayment,
      principalPaid: principalAlloc,
      interestPaid: interestAlloc,
      paymentDate,
      paymentMethod: paymentMethod as any,
      referenceNumber: referenceNumber || undefined,
      remarks: remarks || undefined,
      status: "completed",
    };
    setRepayments((prev) => [newRepayment, ...prev]);
    setDialogOpen(false);
    setSelectedLoan("");
    setPaymentAmount("");
    setPrincipalAllocation("");
    setInterestAllocation("");
    setReferenceNumber("");
    setRemarks("");
  };

  const columns = [
    { header: "Repayment ID", accessorKey: "repaymentId" },
    { header: "Member", accessorKey: "memberName" },
    { header: "Loan ID", accessorKey: "loanId" },
    {
      header: "Total Payment",
      accessorKey: "totalPayment",
      cell: ({ row }: any) => <span className="money-amount">{formatCurrency(row.original.totalPayment)}</span>,
    },
    {
      header: "Principal Paid",
      accessorKey: "principalPaid",
      cell: ({ row }: any) => <span className="money-amount">{formatCurrency(row.original.principalPaid)}</span>,
    },
    {
      header: "Interest Paid",
      accessorKey: "interestPaid",
      cell: ({ row }: any) => <span className="money-amount">{formatCurrency(row.original.interestPaid)}</span>,
    },
    {
      header: "Payment Date",
      accessorKey: "paymentDate",
      cell: ({ row }: any) => formatDate(row.original.paymentDate),
    },
    { header: "Payment Method", accessorKey: "paymentMethod" },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: any) => <StatusBadge status={row.original.status} />,
    },
  ];

  return (
    <AppShell title="Loan Repayments" description="Manage loan repayments.">
      <PageContainer>
        <div className="p-6 space-y-4">
          <PageHeader title="Loan Repayments" description="Manage loan repayments.">
            <Button variant="primary" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" /> Record Repayment
            </Button>
          </PageHeader>

          <DataTable columns={columns} data={repayments} pageSize={10} searchPlaceholder="Search repayments..." />

          <Dialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            title="Record Repayment"
            description="Enter repayment details."
            footer={
              <>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button variant="primary" onClick={handleSave}>Save Repayment</Button>
              </>
            }
          >
            <div className="space-y-4">
              <Select
                label="Select Loan *"
                value={selectedLoan}
                onChange={(e) => setSelectedLoan(e.target.value)}
                options={[{ value: "", label: "Select a loan" }, ...loans.map((l) => ({ value: l.id, label: `${l.loanId} - ${l.memberName}` }))]}
              />

              {selectedLoanData && (
                <div className="rounded-md bg-muted p-3 space-y-1">
                  <p className="text-xs text-secondary-text">Outstanding Principal: <span className="money-amount font-medium text-main-text">{formatCurrency(selectedLoanData.outstandingPrincipal)}</span></p>
                  <p className="text-xs text-secondary-text">Outstanding Interest: <span className="money-amount font-medium text-main-text">{formatCurrency(selectedLoanData.outstandingInterest)}</span></p>
                  <p className="text-xs text-secondary-text">Total Outstanding: <span className="money-amount font-medium text-main-text">{formatCurrency(selectedLoanData.outstandingPrincipal + selectedLoanData.outstandingInterest)}</span></p>
                </div>
              )}

              <Input
                label="Payment Amount *"
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="0.00"
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Principal Allocation"
                  type="number"
                  value={principalAllocation}
                  onChange={(e) => setPrincipalAllocation(e.target.value)}
                  placeholder="0.00"
                />
                <Input
                  label="Interest Allocation"
                  type="number"
                  value={interestAllocation}
                  onChange={(e) => setInterestAllocation(e.target.value)}
                  placeholder="0.00"
                />
              </div>

              {selectedLoanData && totalPayment > 0 && (
                <div className="rounded-md bg-muted p-3">
                  <p className="text-xs text-secondary-text">Remaining Balance Preview</p>
                  <p className="text-lg font-semibold money-amount">{formatCurrency(remainingBalance)}</p>
                </div>
              )}

              <Input
                label="Payment Date"
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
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
              />

              <div>
                <label className="block text-sm font-medium text-main-text mb-1.5">Remarks (optional)</label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={2}
                />
              </div>
            </div>
          </Dialog>
        </div>
      </PageContainer>
    </AppShell>
  );
}