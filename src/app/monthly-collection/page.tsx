"use client";

import { useState, useMemo, useEffect } from "react";
import { Plus, Search, X, Download, CalendarCheck, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatNPR, formatDate } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Input";
import { useFinance } from "@/lib/FinanceContext";
import type { Member } from "@/types";

interface CollectionRecord {
  id: string;
  month: string;
  memberId: string;
  memberName: string;
  amount: number;
  status: "paid" | "unpaid";
  paidDate: string | null;
  paymentMethod: string;
  linkedDepositId: string | null;
}

const COLLECTION_STORAGE_KEY = "sepli_monthly_collections";
const FIXED_AMOUNT_STORAGE_KEY = "sepli_monthly_fixed_amount";

function getMonthLabel(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  const date = new Date(y, m - 1, 1);
  return date.toLocaleString("en-US", { month: "long", year: "numeric" });
}

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default function MonthlyCollectionPage() {
  const finance = useFinance();
  const members = finance.members;

  // --- Monthly Fixed Amount ---
  const [fixedAmount, setFixedAmount] = useState<number>(() => {
    if (typeof window === "undefined") return 2000;
    const stored = localStorage.getItem(FIXED_AMOUNT_STORAGE_KEY);
    return stored ? Number(stored) : 2000;
  });
  const handleFixedAmountChange = (val: number) => {
    setFixedAmount(val);
    if (typeof window !== "undefined")
      localStorage.setItem(FIXED_AMOUNT_STORAGE_KEY, String(val));
  };

  // --- Selected Month ---
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonth);

  // --- Collection Records (localStorage) ---
  const [collectionRecords, setCollectionRecords] = useState<CollectionRecord[]>(
    () => {
      if (typeof window === "undefined") return [];
      const stored = localStorage.getItem(COLLECTION_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    }
  );
  useEffect(() => {
    if (typeof window !== "undefined")
      localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(collectionRecords));
  }, [collectionRecords]);

  // --- Records for the selected month ---
  const monthRecords = useMemo(
    () => collectionRecords.filter((r) => r.month === selectedMonth),
    [collectionRecords, selectedMonth]
  );

  // --- Status map for members ---
  const memberStatusMap = useMemo(() => {
    const map = new Map<string, "paid" | "unpaid">();
    members.forEach((m) => {
      const rec = monthRecords.find((r) => r.memberId === m.id);
      map.set(m.id, rec?.status === "paid" ? "paid" : "unpaid");
    });
    return map;
  }, [members, monthRecords]);

  // --- Payment method per member ---
  const memberMethodMap = useMemo(() => {
    const map = new Map<string, string>();
    members.forEach((m) => {
      const rec = monthRecords.find((r) => r.memberId === m.id);
      map.set(m.id, rec?.paymentMethod || "cash");
    });
    return map;
  }, [members, monthRecords]);

  // --- Derived KPIs ---
  const totalMembers = members.length;
  const paidCount = [...memberStatusMap.values()].filter((s) => s === "paid").length;
  const unpaidCount = totalMembers - paidCount;
  const collectedThisMonth = paidCount * fixedAmount;
  const pendingCollection = unpaidCount * fixedAmount;
  const completionPct = totalMembers > 0 ? Math.round((paidCount / totalMembers) * 100) : 0;

  // --- Filters ---
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  // --- Filtered members ---
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const status = memberStatusMap.get(m.id) || "unpaid";
      if (statusFilter === "paid" && status !== "paid") return false;
      if (statusFilter === "unpaid" && status !== "unpaid") return false;
      const matchesSearch =
        m.fullName.toLowerCase().includes(search.toLowerCase()) ||
        m.memberId.toLowerCase().includes(search.toLowerCase()) ||
        m.phone.includes(search);
      return matchesSearch;
    });
  }, [members, memberStatusMap, statusFilter, search]);

  // --- Month navigation ---
  const navigateMonth = (delta: number) => {
    const [year, month] = selectedMonth.split("-").map(Number);
    const newDate = new Date(year, month - 1 + delta, 1);
    setSelectedMonth(
      `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, "0")}`
    );
  };

  // --- Toggle paid/unpaid ---
  const handleToggle = (member: Member, newStatus: "paid" | "unpaid", paymentMethod?: string) => {
    const memberId = member.id;
    const existingRec = monthRecords.find((r) => r.memberId === memberId);

    if (newStatus === "paid") {
      if (existingRec && existingRec.status === "paid") {
        // Already paid, just update date/method
        setCollectionRecords((prev) =>
          prev.map((r) =>
            r.memberId === memberId && r.month === selectedMonth
              ? { ...r, paidDate: new Date().toISOString().split("T")[0], paymentMethod: paymentMethod || r.paymentMethod }
              : r
          )
        );
      } else {
        // Create new paid record
        const newRec: CollectionRecord = {
          // eslint-disable-next-line react-hooks/purity
        id: `col-${Date.now()}-${memberId}`,
          month: selectedMonth,
          memberId,
          memberName: member.fullName,
          amount: fixedAmount,
          status: "paid",
          paidDate: new Date().toISOString().split("T")[0],
          paymentMethod: paymentMethod || "cash",
          linkedDepositId: null,
        };

        setCollectionRecords((prev) => [
          ...prev.filter((r) => !(r.memberId === memberId && r.month === selectedMonth)),
          newRec,
        ]);

        // Create deposit entry
        // eslint-disable-next-line react-hooks/purity
        const depositId = `deposit-${Date.now()}`;
        finance.addDeposit({
          id: depositId,
          transactionId: `TXN-D${String(finance.deposits.length + 1).padStart(4, "0")}`,
          memberId,
          memberName: member.fullName,
          amount: fixedAmount,
          depositDate: new Date().toISOString().split("T")[0],
          paymentMethod: (paymentMethod || "cash") as any,
          status: "completed",
          source: "monthly_collection",
          note: `Monthly Contribution (${getMonthLabel(selectedMonth)})`,
        });

        // Update the record with linkedDepositId
        setCollectionRecords((prev) =>
          prev.map((r) =>
            r.id === newRec.id ? { ...r, linkedDepositId: depositId } : r
          )
        );
      }
    } else {
      // Mark as unpaid - remove record and linked deposit
      const existingRec = monthRecords.find((r) => r.memberId === memberId);
      if (existingRec?.linkedDepositId) {
        finance.deleteDeposit(existingRec.linkedDepositId);
      }
      setCollectionRecords((prev) =>
        prev.filter((r) => !(r.memberId === memberId && r.month === selectedMonth))
      );

    }
  };

  // --- Export CSV ---
  const handleExportCSV = () => {
    const headers = [
      "Month",
      "Member ID",
      "Member Name",
      "Fixed Amount",
      "Status",
      "Paid Date",
      "Payment Method",
    ];
    const rows = monthRecords.map((r) => [
      r.month,
      r.memberId,
      r.memberName,
      fixedAmount,
      r.status,
      r.paidDate || "—",
      r.paymentMethod,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((cell) =>
            typeof cell === "number"
              ? Number(cell).toLocaleString("en-IN")
              : `"${cell}"`
          )
          .join(",")
      )
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "monthly_collection.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  // --- Helper: checkmark pop animation ---
  const checkmarkVariants = {
    initial: { scale: 0.92, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.92, opacity: 0 },
  };

  return (
    <AppShell
      title="Monthly Collection"
      description="Track fixed monthly contributions by ticking members as they pay."
    >
      <PageContainer>
        <div className="bg-[#FAFAFA] p-6 space-y-6">
          {/* Header Bar */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-24 font-semibold text-[#111827]">
                Monthly Collection
              </h2>
              <p className="text-sm text-[#6B7280]">
                Track fixed monthly contributions by ticking members as they pay.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm text-[#6B7280]">Saturday, 26 December 2026</div>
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
            {/* Fixed Monthly Amount */}
            <div className="bg-white rounded-lg border border-[#E4E4E7] p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                FIXED MONTHLY AMOUNT
              </p>
              <p className="text-2xl font-bold tabular-nums text-[#111827]">
                {formatNPR(fixedAmount)}
              </p>
              <div className="flex gap-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="px-2 py-1 text-xs rounded-md border border-[#E4E4E7] hover:bg-[#F4F4F5] transition-colors"
                  onClick={() => handleFixedAmountChange(Math.max(500, fixedAmount - 500))}
                >
                  -500
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="px-2 py-1 text-xs rounded-md border border-[#E4E4E7] hover:bg-[#F4F4F5] transition-colors"
                  onClick={() => handleFixedAmountChange(fixedAmount + 500)}
                >
                  +500
                </Button>
              </div>
            </div>

            {/* Collected This Month */}
            <div className="bg-white rounded-lg border border-[#E4E4E7] p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                COLLECTED THIS MONTH
              </p>
              <p className="text-2xl font-bold tabular-nums text-[#111827]">
                {formatNPR(collectedThisMonth)}
              </p>
            </div>

            {/* Members Paid */}
            <div className="bg-white rounded-lg border border-[#E4E4E7] p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                MEMBERS PAID
              </p>
              <p className="text-2xl font-bold tabular-nums text-[#111827]">
                {paidCount} / {totalMembers}
              </p>
              <p className="text-xs text-[#6B7280] mt-1">{completionPct}%</p>
            </div>

            {/* Pending Collection */}
            <div className="bg-white rounded-lg border border-[#E4E4E7] p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                PENDING COLLECTION
              </p>
              <p className="text-2xl font-bold tabular-nums text-[#DC2626]">
                {formatNPR(pendingCollection)}
              </p>
              <p className="text-xs text-[#6B7280] mt-1">
                {unpaidCount} {unpaidCount === 1 ? "member" : "members"} left
              </p>
            </div>
          </div>

          {/* Month Selector, Filter & Action Toolbar */}
          <div className="bg-white rounded-lg border border-[#E4E4E7] p-5">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <div className="flex flex-col sm:flex-row gap-2 flex-1">
                {/* Month Switcher */}
                <div className="inline-flex items-center bg-[#F4F4F5] rounded-lg p-1 gap-1">
                  <button
                    onClick={() => navigateMonth(-1)}
                    className="p-1.5 rounded-md hover:bg-[#E4E4E7] transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
                  </button>
                  <span className="text-xs font-medium text-[#111827] px-2 tabular-nums">
                    {getMonthLabel(selectedMonth)}
                  </span>
                  <button
                    onClick={() => navigateMonth(1)}
                    className="p-1.5 rounded-md hover:bg-[#E4E4E7] transition-colors"
                  >
                    <ChevronRight className="h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
                  </button>
                </div>

                {/* Status Filter Tabs */}
                <div className="inline-flex items-center bg-[#F4F4F5] rounded-lg p-1 gap-1">
                  {["all", "paid", "unpaid"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setStatusFilter(tab)}
                      className={cn(
                        "px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150",
                        statusFilter === tab
                          ? "bg-white text-[#111827] border border-[#E4E4E7]"
                          : "text-[#6B7280] hover:text-[#111827]"
                      )}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)} (
                      {tab === "all"
                        ? totalMembers
                        : tab === "paid"
                        ? paidCount
                        : unpaidCount}
                      )
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div className="relative flex-1 max-w-sm">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    placeholder="Search member by name, ID, or phone..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-[#E4E4E7] bg-white focus:outline-none focus:ring-2 focus:ring-[#18181B] transition-colors duration-150 hover:border-[#D4D4D8]"
                  />
                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-[#F4F4F5]"
                    >
                      <X className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.5} />
                    </button>
                  )}
                </div>
              </div>

              {/* Export CSV */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white border-[#E4E4E7] text-[#111827] rounded-lg hover:bg-[#F4F4F5] active:scale-[0.98] transition-all duration-150"
                  onClick={handleExportCSV}
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.5} /> Export Month CSV
                </Button>
              </div>
            </div>
          </div>

          {/* Member Checklist Table */}
          <div className="bg-white rounded-lg border border-[#E4E4E7] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#FAFAFA] border-b border-[#E4E4E7]">
                  <tr>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Paid
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Member
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Fixed Amount
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Paid Date
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Method
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F5]">
                  {filteredMembers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-[#6B7280] text-sm">
                        No members found. Try adjusting your search or filters.
                      </td>
                    </tr>
                  ) : (
                    filteredMembers.map((m) => {
                      const isPaid = memberStatusMap.get(m.id) === "paid";
                      const paidDate = monthRecords.find((r) => r.memberId === m.id)?.paidDate;
                      const method = memberMethodMap.get(m.id) || "cash";
                      return (
                        <tr
                          key={m.id}
                          className={cn(
                            "transition-colors duration-150",
                            isPaid && "bg-[#FAFAFA]"
                          )}
                        >
                          {/* Paid Checkbox */}
                          <td className="px-4 py-3">
                            <button
                              onClick={() =>
                                handleToggle(m, isPaid ? "unpaid" : "paid", method)
                              }
                              className={cn(
                                "w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-150",
                                isPaid
                                  ? "bg-[#18181B] border-[#18181B]"
                                  : "bg-white border-[#D4D4D8] hover:border-[#A1A1AA]"
                              )}
                            >
                              {isPaid && (
                                <motion.div
                                  initial={{ scale: 0.92, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.92, opacity: 0 }}
                                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                                >
                                  <Check className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
                                </motion.div>
                              )}
                            </button>
                          </td>

                          {/* Member */}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#F4F4F5] flex items-center justify-center text-xs font-medium text-[#6B7280] overflow-hidden flex-shrink-0">
                                {m.photo ? (
                                  <img
                                    src={m.photo}
                                    alt=""
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  m.fullName
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .toUpperCase()
                                    .slice(0, 2)
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-[#111827]">
                                  {m.fullName}
                                </p>
                                <p className="text-xs text-[#6B7280]">
                                  Member ID: {m.memberId}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Fixed Amount */}
                          <td className="px-4 py-3 tabular-nums">
                            <span
                              className={cn(
                                "font-medium",
                                isPaid ? "text-[#059669]" : "text-[#6B7280]"
                              )}
                            >
                              रु. {fixedAmount.toLocaleString("en-IN")}
                            </span>
                          </td>

                          {/* Paid Date */}
                          <td className="px-4 py-3 tabular-nums text-[#111827]">
                            {isPaid && paidDate ? formatDate(paidDate) : "—"}
                          </td>

                          {/* Method */}
                          <td className="px-4 py-3">
                            <select
                              value={method}
                              onChange={(e) => {
                                if (isPaid) {
                                  // Update payment method in collection record
                                  setCollectionRecords((prev) =>
                                    prev.map((r) =>
                                      r.memberId === m.id && r.month === selectedMonth
                                        ? { ...r, paymentMethod: e.target.value }
                                        : r
                                    )
                                  );
                                }
                              }}
                              className="text-xs rounded-md border border-[#E4E4E7] bg-white px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#18181B] transition-colors duration-150 hover:border-[#D4D4D8]"
                            >
                              <option value="cash">Cash</option>
                              <option value="bank_transfer">Bank Transfer</option>
                              <option value="esewa">eSewa / Khalti</option>
                              <option value="other">Other</option>
                            </select>
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium",
                                isPaid
                                  ? "bg-[#ECFDF5] text-[#065F46]"
                                  : "bg-[#F4F4F5] text-[#4B5563]"
                              )}
                            >
                              <span
                                className={cn(
                                  "w-1.5 h-1.5 rounded-full",
                                  isPaid ? "bg-[#10B981]" : "bg-[#9CA3AF]"
                                )}
                              />
                              {isPaid ? "Paid" : "Unpaid"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}