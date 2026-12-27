"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, formatPercent } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { MemberSearchSelect } from "@/components/ui/MemberSearchSelect";
import { StatusBadge } from "@/components/shared/Badges";
import { DataTable } from "@/components/ui/DataTable";
import { useFinance } from "@/lib/FinanceContext";
import type { Loan } from "@/types";
import Link from "next/link";

const interestTypes = [
  { value: "simple_flat", label: "Simple / Flat Interest" },
  { value: "reducing_balance", label: "Reducing Balance Interest" },
  { value: "custom", label: "Custom Configuration" },
];

const durationUnits = [
  { value: "days", label: "Days" },
  { value: "weeks", label: "Weeks" },
  { value: "months", label: "Months" },
];

const repaymentFreqs = [
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "custom", label: "Custom" },
];

export default function LoansPage() {
  const finance = useFinance();
  const loans = finance.loans;
  const members = finance.members;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  // Form state
  const [selectedMember, setSelectedMember] = useState("");
  const [principal, setPrincipal] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [interestType, setInterestType] = useState("simple_flat");
  const [duration, setDuration] = useState("");
  const [durationUnit, setDurationUnit] = useState("months");
  const [startDate, setStartDate] = useState(() => (typeof window !== "undefined" ? new Date().toISOString().split("T")[0] : ""));
  const [repaymentFreq, setRepaymentFreq] = useState("monthly");
  const [remarks, setRemarks] = useState("");
  const [memberError, setMemberError] = useState("");
  const [principalError, setPrincipalError] = useState("");
  const [rateError, setRateError] = useState("");
  const [durationError, setDurationError] = useState("");

  const filteredLoans = statusFilter === "all" ? loans : loans.filter((l) => l.status === statusFilter);

  // Calculation preview
  const principalNum = Number(principal) || 0;
  const rateNum = Number(interestRate) || 0;
  const durationNum = Number(duration) || 0;
  const estimatedInterest = Math.round(principalNum * (rateNum / 100) * (durationNum / 12));
  const totalPayable = principalNum + estimatedInterest;
  const installmentAmount = durationNum > 0 ? Math.round(totalPayable / durationNum) : 0;

  const handleSave = () => {
    let valid = true;
    if (!selectedMember) {
      setMemberError("Please select a member.");
      valid = false;
    } else {
      // Data validation restriction: a member may not receive a new loan
      // while they still have an active or overdue loan with an outstanding balance.
      const activeLoans = finance.getMemberActiveLoans(selectedMember);
      if (activeLoans.length > 0) {
        setMemberError(
          "This member already has an active loan. Settle it before issuing a new one."
        );
        valid = false;
      } else {
        setMemberError("");
      }
    }
    const p = Number(principal);
    if (!principal || isNaN(p) || p <= 0) {
      setPrincipalError("Enter a valid positive principal amount.");
      valid = false;
    } else {
      setPrincipalError("");
    }
    const r = Number(interestRate);
    if (!interestRate || isNaN(r) || r < 0 || r > 100) {
      setRateError("Enter a valid interest rate between 0 and 100.");
      valid = false;
    } else {
      setRateError("");
    }
    const d = Number(duration);
    if (!duration || isNaN(d) || d <= 0) {
      setDurationError("Enter a valid positive duration.");
      valid = false;
    } else {
      setDurationError("");
    }
    if (!valid) return;
    const member = members.find((m) => m.id === selectedMember);
    const dueDate = new Date(startDate);
    if (durationUnit === "months") dueDate.setMonth(dueDate.getMonth() + durationNum);
    else if (durationUnit === "weeks") dueDate.setDate(dueDate.getDate() + durationNum * 7);
    else dueDate.setDate(dueDate.getDate() + durationNum);

    const newLoan: Loan = {
      id: `loan-${loans.length + 1}`,
      loanId: `LN-${String(loans.length + 1).padStart(4, "0")}`,
      memberId: selectedMember,
      memberName: member?.fullName || "",
      principalAmount: principalNum,
      interestRate: rateNum,
      interestType: interestType as any,
      interestFrequency: "monthly",
      duration: durationNum,
      durationUnit: durationUnit as any,
      startDate,
      dueDate: dueDate.toISOString().split("T")[0],
      repaymentFrequency: repaymentFreq as any,
      installmentAmount,
      totalPayable,
      estimatedInterest,
      paidAmount: 0,
      outstandingPrincipal: principalNum,
      outstandingInterest: estimatedInterest,
      status: "active",
      remarks: remarks || undefined,
    };
    finance.addLoan(newLoan);
    setDialogOpen(false);
    setSelectedMember("");
    setPrincipal("");
    setInterestRate("");
    setDuration("");
    setRemarks("");
    setMemberError("");
    setPrincipalError("");
    setRateError("");
    setDurationError("");
  };

  const columns = [
    { header: "Loan ID", accessorKey: "loanId", cell: ({ row }: any) => (
        <Link href={`/loans/${row.original.id}`} className="text-primary hover:underline">
          {row.original.loanId}
        </Link>
      ),
    },
    { header: "Member", accessorKey: "memberName" },
    { header: "Principal", accessorKey: "principalAmount", cell: ({ row }: any) => <span className="money-amount">{formatCurrency(row.original.principalAmount)}</span> },
    { header: "Interest Rate", accessorKey: "interestRate", cell: ({ row }: any) => `${row.original.interestRate}%` },
    { header: "Duration", accessorKey: "duration", cell: ({ row }: any) => `${row.original.duration} ${row.original.durationUnit}` },
    { header: "Outstanding", accessorKey: "outstandingPrincipal", cell: ({ row }: any) => (
        <span className="money-amount">{formatCurrency(row.original.outstandingPrincipal + row.original.outstandingInterest)}</span>
      ),
    },
    { header: "Status", accessorKey: "status", cell: ({ row }: any) => <StatusBadge status={row.original.status} /> },
  ];

  return (
    <AppShell title="Loans" description="Manage group loans.">
      <PageContainer>
        <div className="p-6 space-y-4">
          <PageHeader title="Loans" description="Manage group loans.">
            <Button variant="primary" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" /> Create Loan
            </Button>
          </PageHeader>

          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Total Loans Issued</p>
              <p className="text-lg font-semibold">{loans.length}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Active Loans</p>
              <p className="text-lg font-semibold">{loans.filter((l) => l.status === "active").length}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Outstanding Principal</p>
              <p className="text-lg font-semibold money-amount">{formatCurrency(loans.reduce((s, l) => s + (Number(l.outstandingPrincipal) || 0), 0))}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Overdue Loans</p>
              <p className="text-lg font-semibold text-danger">{loans.filter((l) => l.status === "overdue").length}</p>
            </div>
          </div>

          <div className="flex gap-2">
            {["all", "active", "completed", "overdue", "pending"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "px-3 py-1.5 text-xs rounded-md border transition-colors",
                  statusFilter === s ? "bg-primary text-white border-primary" : "border-border text-secondary-text hover:bg-border"
                )}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          <DataTable columns={columns} data={filteredLoans} pageSize={10} searchPlaceholder="Search loans..." />

          {/* Create Loan Dialog */}
          <Dialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            title="Create Loan"
            description="Enter loan details."
            footer={
              <>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button variant="primary" onClick={handleSave}>Create Loan</Button>
              </>
            }
          >
            <div className="space-y-4">
              <MemberSearchSelect
                label="Select Member *"
                value={selectedMember}
                onChange={setSelectedMember}
                error={memberError}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Principal Amount *"
                  type="number"
                  value={principal}
                  onChange={(e) => setPrincipal(e.target.value)}
                  placeholder="0.00"
                  error={principalError}
                />
                <Input
                  label="Interest Rate (%) *"
                  type="number"
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                  placeholder="12"
                  error={rateError}
                />
              </div>

              <Select
                label="Interest Type"
                value={interestType}
                onChange={(e) => setInterestType(e.target.value)}
                options={interestTypes}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Duration *"
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="6"
                  error={durationError}
                />
                <Select
                  label="Duration Unit"
                  value={durationUnit}
                  onChange={(e) => setDurationUnit(e.target.value)}
                  options={durationUnits}
                />
              </div>

              <Input
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />

              <Select
                label="Repayment Frequency"
                value={repaymentFreq}
                onChange={(e) => setRepaymentFreq(e.target.value)}
                options={repaymentFreqs}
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

              {/* Calculation Preview */}
              {principalNum > 0 && rateNum > 0 && durationNum > 0 && (
                <div className="rounded-md bg-muted p-4 space-y-2">
                  <p className="text-sm font-medium text-main-text">Loan Calculation Preview (illustrative)</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-secondary-text">Principal</p>
                      <p className="font-medium money-amount">{formatCurrency(principalNum)}</p>
                    </div>
                    <div>
                      <p className="text-secondary-text">Interest Rate</p>
                      <p className="font-medium">{rateNum}%</p>
                    </div>
                    <div>
                      <p className="text-secondary-text">Estimated Interest</p>
                      <p className="font-medium money-amount">{formatCurrency(estimatedInterest)}</p>
                    </div>
                    <div>
                      <p className="text-secondary-text">Total Payable</p>
                      <p className="font-medium money-amount">{formatCurrency(totalPayable)}</p>
                    </div>
                    <div>
                      <p className="text-secondary-text">Estimated Installment</p>
                      <p className="font-medium money-amount">{formatCurrency(installmentAmount)}</p>
                    </div>
                    <div>
                      <p className="text-secondary-text">Duration</p>
                      <p className="font-medium">{durationNum} {durationUnit}</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-secondary-text mt-2">
                    Interest is calculated as: Principal × (Rate/100) × (Duration/12). These are estimates based on simple interest.
                  </p>
                </div>
              )}
            </div>
          </Dialog>
        </div>
      </PageContainer>
    </AppShell>
  );
}