"use client";

import { useState, useMemo } from "react";
import { Plus, Search, X, MoreHorizontal, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatNPR, formatDate } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { MemberSearchSelect } from "@/components/ui/MemberSearchSelect";
import { DataTable } from "@/components/ui/DataTable";
import { useFinance } from "@/lib/FinanceContext";
import type { Deposit } from "@/types";

export default function DepositsPage() {
  const finance = useFinance();
  const deposits = finance.deposits;
  const members = finance.members;

  // --- Form state ---
  const [selectedMember, setSelectedMember] = useState("");
  const [amount, setAmount] = useState("");
  const [depositDate, setDepositDate] = useState(
    typeof window !== "undefined" ? new Date().toISOString().split("T")[0] : ""
  );
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [remarks, setRemarks] = useState("");
  const [amountError, setAmountError] = useState("");
  const [memberError, setMemberError] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // --- Dynamic KPI Calculations ---
  const completedDeposits = deposits.filter((d) => d.status === "completed");
  const pendingDeposits = deposits.filter((d) => d.status === "pending");
  const completedSum = completedDeposits.reduce(
    (s, d) => s + (Number(d.amount) || 0),
    0
  );
  const pendingSum = pendingDeposits.reduce(
    (s, d) => s + (Number(d.amount) || 0),
    0
  );
  const totalCount = deposits.length;
  const avgAmount = completedDeposits.length > 0 ? Math.round(completedSum / completedDeposits.length) : 0;

  // --- Filter State ---
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState("all");

  const paymentMethodLabels: Record<string, string> = {
    cash: "Cash",
    bank_transfer: "Bank Transfer",
    esewa: "eSewa / Khalti",
    other: "Other",
  };

  // --- Filtered deposits ---
  const filteredDeposits = deposits.filter((d) => {
    const matchesSearch =
      d.transactionId.toLowerCase().includes(search.toLowerCase()) ||
      (d.memberName || "").toLowerCase().includes(search.toLowerCase()) ||
      (d.paymentMethod || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || d.status === statusFilter;
    const matchesPayment =
      paymentMethodFilter === "all" ||
      (d.paymentMethod || "").toLowerCase() === paymentMethodFilter.toLowerCase();
    return matchesSearch && matchesStatus && matchesPayment;
  });

  // --- Export CSV ---
  const handleExportCSV = () => {
    const headers = [
      "Transaction ID",
      "Member Name",
      "Amount (NPR)",
      "Deposit Date",
      "Payment Method",
      "Status",
    ];
    const rows = filteredDeposits.map((d) => [
      d.transactionId,
      d.memberName || "",
      Number(d.amount) || 0,
      formatDate(d.depositDate),
      paymentMethodLabels[d.paymentMethod || ""] || d.paymentMethod || "",
      d.status,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map(
            (cell) =>
              typeof cell === "number"
                ? Number(cell).toLocaleString("en-IN")
                : '"' + cell + '"'
          )
          .join(",")
      )
      .join("\n");
    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "deposits.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  // --- Row click handler for status update ---
  const handleStatusUpdate = (d: Deposit, newStatus: string) => {
    finance.updateDeposit(d.id, { status: newStatus as any });
    setOpenMenuId(null);
  };

  // --- Handle Save Deposit ---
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
    finance.addDeposit(newDeposit);
    setDialogOpen(false);
    setSelectedMember("");
    setAmount("");
    setReferenceNumber("");
    setRemarks("");
  };

  return (
    <AppShell title="Deposits" description="Manage member deposits.">
      <PageContainer>
        <div className="bg-[#FAFAFA] p-6 space-y-6">
          {/* Header Bar */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-24 font-semibold text-[#111827]">Deposits</h2>
              <p className="text-sm text-[#6B7280]">
                Manage member deposits, payment methods, and verification status.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Date Pill */}
              <div className="text-sm text-[#6B7280]">Saturday, 26 December 2026</div>
              {/* Notification Bell */}
              <button className="p-2 rounded-md hover:bg-[#F4F4F5] transition-colors">
                <svg
                  className="h-4 w-4 text-[#6B7280]"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  fill="none"
                >
                  <path d="M21 2a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10l7 5 7-5V2z" />
                  <path d="M2 4l6 6h11a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h11" />
                </svg>
              </button>
              {/* Admin Pill */}
              <div className="flex items-center gap-2 px-3 py-1 rounded-md border border-[#E4E4E7] bg-white">
                <span className="text-xs font-medium text-[#111827]">Admin</span>
                <svg
                  className="h-3.5 w-3.5 text-[#6B7280]"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  fill="none"
                >
                  <path d="M3 4h18M3 12h18M3 20h18" />
                </svg>
              </div>
            </div>
          </div>

          {/* 4-Column Summary Metric Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg border border-[#E4E4E7] p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                TOTAL DEPOSITS (COMPLETED)
              </p>
              <p className="text-2xl font-bold tabular-nums text-[#111827]">
                {formatNPR(completedSum)}
              </p>
            </div>

            <div className="bg-white rounded-lg border border-[#E4E4E7] p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                PENDING APPROVAL
              </p>
              <p className="text-2xl font-bold tabular-nums text-[#111827]">
                {formatNPR(pendingSum)}{" "}
                {pendingDeposits.length === 1 ? "(1 transaction)" : `(${pendingDeposits.length} transactions)`}
              </p>
            </div>

            <div className="bg-white rounded-lg border border-[#E4E4E7] p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                TOTAL TRANSACTIONS
              </p>
              <p className="text-2xl font-bold tabular-nums text-[#111827]">
                {totalCount}
              </p>
            </div>

            <div className="bg-white rounded-lg border border-[#E4E4E7] p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                AVG. DEPOSIT AMOUNT
              </p>
              <p className="text-2xl font-bold tabular-nums text-[#111827]">
                {formatNPR(avgAmount)}
              </p>
            </div>
          </div>

          {/* Filter, Search & Action Toolbar */}
          <div className="bg-white rounded-lg border border-[#E4E4E7] p-5">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              {/* Left: Segmented tabs + Search + Payment Method */}
              <div className="flex flex-col sm:flex-row gap-2 flex-1">
                {/* Segmented status filter */}
                <div className="inline-flex items-center bg-[#F4F4F5] rounded-lg p-1 gap-1">
                  {["all", "completed", "pending"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setStatusFilter(tab)}
                      className={cn(
                        "px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150",
                        statusFilter === tab
                          ? "bg-white text-[#111827] border border-[#E4E4E7] shadow-none"
                          : "text-[#6B7280] hover:text-[#111827]"
                      )}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)} ({
                        tab === "all"
                          ? totalCount
                          : filteredDeposits.filter((d) => d.status === tab).length
                      })
                      </button>
                  ))}
                </div>

                {/* Search input */}
                <div className="relative flex-1 max-w-sm">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    placeholder="Search by TXN ID, member, or method..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-[#E4E4E7] bg-white focus:outline-none focus:ring-2 focus:ring-[#18181B] transition-colors duration-150 hover:border-[#D4D4D8]"
                  />
                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-[#F4F4F5]"
                    >
                      <X className="h-3.5 w-3.5 text-[#6B7280] strokeWidth={1.5}" />
                    </button>
                  )}
                </div>

                {/* Payment Method filter */}
                <Select
                  label="Payment Method"
                  value={paymentMethodFilter}
                  onChange={(e) =>
                    setPaymentMethodFilter(e.target.value as string)
                  }
                  options={[
                    { value: "all", label: "All Methods" },
                    { value: "cash", label: "Cash" },
                    { value: "bank_transfer", label: "Bank Transfer" },
                    { value: "esewa", label: "eSewa / Khalti" },
                    { value: "other", label: "Other" },
                  ]}
                />
              </div>

              {/* Right: Export CSV + Record Deposit */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white border-[#E4E4E7] text-[#111827] rounded-lg hover:bg-[#F4F4F5] active:scale-[0.98] transition-all duration-150"
                  onClick={handleExportCSV}
                >
                  <Download className="h-3.5 w-3.5 strokeWidth={1.5}" /> Export CSV
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="bg-[#18181B] text-white rounded-lg active:scale-[0.98] transition-all duration-150"
                  onClick={() => setDialogOpen(true)}
                >
                  <Plus className="h-3.5 w-3.5 strokeWidth={1.5}" /> Record Deposit
                </Button>
              </div>
            </div>
          </div>

          {/* Deposits Data Table */}
          <div className="bg-white rounded-lg border border-[#E4E4E7] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#FAFAFA] border-b border-[#E4E4E7]">
                  <tr>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Transaction ID
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Member
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Deposit Date
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Payment Method
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F5]">
                  {filteredDeposits.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center text-[#6B7280] text-sm">
                        No deposits found. Try adjusting your search or filters.
                      </td>
                    </tr>
                  ) : (
                    filteredDeposits.map((d, i) => (
                      <tr
                        key={d.id}
                        className="hover:bg-[#FAFAFA] transition-colors duration-120 cursor-pointer"
                        onClick={() => setOpenMenuId(d.id)}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-medium text-[#6B7280] tabular-nums">
                              {d.transactionId}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#111827] tabular-nums">
                          {d.memberName || "—"}
                        </td>
                        <td className="px-4 py-3 font-medium tabular-nums">
                          {d.status === "completed" ? (
                            <span className="text-[#059669]">+रु. {(Number(d.amount) || 0).toLocaleString("en-IN")}</span>
                          ) : (
                            <span className="text-[#111827]">रु. {(Number(d.amount) || 0).toLocaleString("en-IN")}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[#111827] tabular-nums">
                          {formatDate(d.depositDate)}
                        </td>
                        <td className="px-4 py-3 text-[#111827] tabular-nums">
                          {paymentMethodLabels[d.paymentMethod || ""] || d.paymentMethod || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium",
                              d.status === "completed"
                                ? "bg-[#ECFDF5] text-[#065F46]"
                                : "bg-[#FFFBEB] text-[#92400E]"
                            )}
                          >
                            <span
                              className={cn(
                                "w-1.5 h-1.5 rounded-full",
                                d.status === "completed" ? "bg-[#10B981]" : "bg-[#F59E0B]"
                              )}
                            />
                            {d.status === "completed" ? "Completed" : "Pending"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="relative flex items-center gap-2">
                            {d.status === "pending" && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStatusUpdate(d, "completed");
                                }}
                                className="px-3 py-1 text-xs font-medium border border-[#E4E4E7] rounded-md hover:bg-[#ECFDF5] hover:text-[#065F46] hover:border-[#A7F3D0] transition-all duration-150"
                              >
                                Approve
                              </button>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuId(d.id);
                              }}
                              className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150"
                            >
                              <MoreHorizontal
                                className="h-4 w-4 text-[#6B7280] strokeWidth={1.5}"
                              />
                            </button>
                            {openMenuId === d.id && (
                              <div className="absolute right-0 top-8 z-10 bg-white border border-[#E4E4E7] rounded-lg py-1 min-w-[160px]">
                                {d.status === "pending" && (
                                  <>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleStatusUpdate(d, "completed");
                                      }}
                                      className="w-full text-left px-3 py-2 text-sm text-[#111827] hover:bg-[#FAFAFA] transition-colors duration-150"
                                    >
                                      Approve
                                    </button>
                                  </>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full text-left px-3 py-2 text-sm text-[#111827] hover:bg-[#FAFAFA] transition-colors duration-150"
                                >
                                  View Details
                                </button>
                                {d.status === "pending" && (
                                  <>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleStatusUpdate(d, "pending");
                                      }}
                                      className="w-full text-left px-3 py-2 text-sm text-[#111827] hover:bg-[#FAFAFA] transition-colors duration-150"
                                    >
                                      Mark as Pending
                                    </button>
                                  </>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const confirmed = window.confirm(
                                      "Are you sure you want to delete this deposit?"
                                    );
                                    if (confirmed) {
                                      finance.deleteDeposit(d.id);
                                      setOpenMenuId(null);
                                    }
                                  }}
                                  className="w-full text-left px-3 py-2 text-sm text-[#111827] hover:bg-[#FAFAFA] transition-colors duration-150"
                                >
                                  Delete Deposit
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Record Deposit Dialog */}
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Record Deposit"
          description="Enter deposit details."
          footer={
            <>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSave}>
                Save Deposit
              </Button>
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
              onChange={(e) => setPaymentMethod(e.target.value as string)}
              options={[
                { value: "cash", label: "Cash" },
                { value: "bank_transfer", label: "Bank Transfer" },
                { value: "esewa", label: "eSewa / Khalti" },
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
              <label className="block text-sm font-medium text-[#111827] mb-1.5">Remarks (optional)</label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#E4E4E7] bg-white focus:outline-none focus:ring-2 focus:ring-[#18181B] transition-colors duration-150 hover:border-[#D4D4D8]"
                rows={3}
              />
            </div>
          </div>
        </Dialog>

      </PageContainer>
    </AppShell>
  );
}