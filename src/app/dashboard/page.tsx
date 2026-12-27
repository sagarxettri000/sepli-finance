"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useFinance } from "@/lib/FinanceContext";
import { formatNPR, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

import { Bell, X, Check, Copy, ExternalLink } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

/* ---------- Notification Modal (Slide-Over Drawer) ---------- */
function NotificationsModal({ isOpen, onClose, finance }: {
  isOpen: boolean;
  onClose: () => void;
  finance: any;
}) {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);
  const [filter, setFilter] = useState("all");
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load dismissed from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("sepli_dismissed_alerts");
    if (stored) setDismissedAlerts(JSON.parse(stored));
  }, []);

  // Save dismissed to localStorage
  useEffect(() => {
    localStorage.setItem("sepli_dismissed_alerts", JSON.stringify(dismissedAlerts));
  }, [dismissedAlerts]);

  // Derive alerts from finance
  useEffect(() => {
    const newAlerts: any[] = [];

    // Loan installment alerts
    finance.loans?.filter((l: any) => l.status === "active").forEach((loan: any) => {
      const remainingBalance = (loan.outstandingPrincipal || 0) + (loan.outstandingInterest || 0);
      if (remainingBalance <= 0) return;

      const today = new Date();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const disbursedDate = new Date(loan.startDate);
      const currentYear = today.getFullYear();
      const currentMonth = today.getMonth();
      const maxDay = new Date(currentYear, currentMonth + 1, 0).getDate();
      const dueDay = Math.min(disbursedDate.getDate(), maxDay);
      const dueDate = new Date(currentYear, currentMonth, dueDay);
      const dueDateStr = formatDate(dueDate);

      const currentMonthRepayments = (finance.repayments || [])
        .filter((r: any) => r.loanId === loan.id && new Date(r.paymentDate).getFullYear() === currentYear && new Date(r.paymentDate).getMonth() === currentMonth);

      const hasPaidCurrentCycle = currentMonthRepayments.length > 0;

      if (!hasPaidCurrentCycle) {
        const daysUntilDue = dueDate.getTime() - todayStart.getTime();
        const daysDiff = Math.ceil(daysUntilDue / (1000 * 60 * 60 * 24));

        const member = finance.members.find((m: any) => m.id === loan.memberId);

        if (daysDiff < 0) {
          const overdueDays = Math.abs(daysDiff);
          newAlerts.push({
            id: `loan-installment-${loan.id}-overdue`,
            severity: "high",
            category: "loans",
            title: "Loan Installment Overdue",
            subtitle: member ? `${member.fullName} (${loan.loanId})` : "Member",
            description: `Due ${dueDateStr} · ${overdueDays} days overdue · Bal: ₹${remainingBalance.toLocaleString("en-IN")}`,
            action: `/loans?loanId=${loan.id}`,
          });
        } else if (daysDiff <= 5) {
          newAlerts.push({
            id: `loan-installment-${loan.id}-upcoming`,
            severity: "medium",
            category: "loans",
            title: "Upcoming Loan Installment",
            subtitle: member ? `${member.fullName} (${loan.loanId})` : "Member",
            description: `Due ${formatDate(dueDate)} · ${daysDiff} days remaining · Bal: ₹${remainingBalance.toLocaleString("en-IN")}`,
            action: `/repayments?loanId=${loan.id}`,
          });
        }
      }
    });

    // Monthly collection alerts
    const selectedMonth = finance.selectedMonth || new Date().toISOString().slice(0, 7);
    let collectionRecords: any[] = [];
    try {
      const stored = localStorage.getItem("sepli_monthly_collections");
      if (stored) collectionRecords = JSON.parse(stored);
    } catch {}

    const unpaidMembers = (finance.members || []).filter((m: any) => {
      return !collectionRecords.some((r: any) => r.memberId === m.id && r.month === selectedMonth && r.status === "paid");
    });

    if (unpaidMembers.length > 0) {
      const fixedAmount = Number(localStorage.getItem("sepli_monthly_fixed_amount") || 2000);
      const totalPending = unpaidMembers.length * fixedAmount;
      newAlerts.push({
        id: `monthly-collection-${selectedMonth}-unpaid`,
        severity: "medium",
        category: "collections",
        title: "Unpaid Monthly Collection",
        subtitle: `${unpaidMembers.length} members unpaid for ${selectedMonth.split("-")[1]}`,
        description: `${unpaidMembers.length} members unpaid for ${selectedMonth.split("-")[1]} (₨ ${totalPending.toLocaleString("en-IN")} pending)`,
        action: `/monthly-collection?filter=unpaid`,
      });
    }

    // Pending approvals alerts
    const pendingDeposits = (finance.deposits || []).filter((d: any) => d.status === "pending") || [];
    const pendingWithdrawals = (finance.withdrawals || []).filter((w: any) => w.status === "pending") || [];

    if (pendingDeposits.length > 0 || pendingWithdrawals.length > 0) {
      const totalCount = pendingDeposits.length + pendingWithdrawals.length;
      newAlerts.push({
        id: `pending-approvals-${totalCount}`,
        severity: "info",
        category: "approvals",
        title: "Pending Approvals",
        subtitle: `${totalCount} transaction${totalCount !== 1 ? "s" : ""} awaiting verification`,
        description: `${pendingDeposits.length} deposit${pendingDeposits.length !== 1 ? "s" : ""} and ${pendingWithdrawals.length} withdrawal${pendingWithdrawals.length !== 1 ? "s" : ""} pending approval`,
        action: `/deposits`,
      });
    }

    // Negative cash balance alert
    const totalDeposits = (finance.deposits || [])
      .filter((d: any) => d.status === "completed")
      .reduce((sum: number, d: any) => sum + (Number(d.amount) || 0), 0);

    const totalWithdrawals = (finance.withdrawals || [])
      .filter((w: any) => w.status === "completed")
      .reduce((sum: number, w: any) => sum + (Number(w.amount) || 0), 0);

    const totalLoanDisbursed = (finance.loans || [])
      .filter((l: any) => l.status === "active")
      .reduce((sum: number, l: any) => sum + (Number(l.principalAmount) || 0), 0);

    const totalLoanRepayments = (finance.repayments || [])
      .filter((r: any) => r.status === "completed")
      .reduce((sum: number, r: any) => sum + (Number(r.totalPayment) || 0), 0);

    const totalExpenses = (finance.expenses || [])
      .filter((e: any) => e.status === "paid")
      .reduce((sum: number, e: any) => sum + (Number(e.amount) || 0), 0);

    const availableCashBalance = totalDeposits + totalLoanRepayments - (totalWithdrawals + totalLoanDisbursed + totalExpenses);

    if (availableCashBalance < 0) {
      newAlerts.push({
        id: `negative-cash`,
        severity: "high",
        category: "cash",
        title: "Negative Cash Balance",
        subtitle: "Available cash is below zero",
        description: `Deficit: -₨ ${availableCashBalance.toLocaleString("en-IN")}`,
        action: `/dashboard`,
      });
    }

    setAlerts(newAlerts);
  }, [finance, dismissedAlerts]);

  // Count active alerts
  const activeAlerts = alerts.filter((a: any) => !dismissedAlerts.includes(a.id));

  // Dismiss alert
  const dismissAlert = (alertId: string) => {
    setDismissedAlerts((prev) => [...prev, alertId]);
  };

  // Open system settings
  const openSettings = () => {
    const cap = (window as any).Capacitor;
    if (cap?.Plugins?.App?.openSettings) {
      cap.Plugins.App.openSettings();
      return;
    }
    try {
      window.open("intent:#Intent;action=android.settings.APPLICATION_DETAILS_SETTINGS;package=com.sepli.finance;scheme=package;end", "_system");
    } catch {
// Silently fail - user can manually open device settings
    }
  };

  return (
    <div className="relative">
      {/* Bell button that toggles modal */}
      <button
        aria-label="Notifications"
        onClick={(e) => {
          e.stopPropagation();
          setIsPopoverOpen(!isPopoverOpen);
        }}
        className={cn(
          "relative p-1.5 rounded-lg border border-[#E4E4E7] hover:bg-[#F4F4F5] transition-colors duration-150",
          isPopoverOpen && "z-50"
        )}
      >
        <Bell className="h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
        {activeAlerts.length > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-[10px] font-medium text-white flex items-center justify-center">
            {activeAlerts.length > 99 ? "99+" : activeAlerts.length}
          </span>
        )}
      </button>

      {/* Popover Panel */}
      {isPopoverOpen && (
        <div
          ref={containerRef}
          className="absolute right-0 top-full w-[420px] max-w-[96vw] rounded-2xl bg-white border border-[#E4E4E7] z-50 shadow-xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-4">
            <h3 className="text-sm font-medium text-[#111827]">
              Notifications
              <span className="text-xs text-[#6B7280]">({activeAlerts.length})</span>
            </h3>
            <button
              onClick={() => setIsPopoverOpen(false)}
              className="text-[10px] text-[#6B7280] hover:text-[#111827] transition-colors duration-150"
            >
              X
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="flex border-b border-[#E4E4E7]">
            {"all loans collections approvals".split(" ").map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={cn(
                  "flex-1 py-2 text-sm font-medium rounded-t-lg transition-colors duration-150",
                  filter === tab ? "bg-[#F4F4F5] text-[#111827] border-b-2 border-[#18181B]" : "text-[#6B7280] hover:text-[#111827]"
                )}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}

            <button
              onClick={() => setFilter("all")}
              className="flex-1 py-2 text-sm font-medium rounded-t-lg transition-colors duration-150"
            >
              All
            </button>
          </div>

          {/* Dismiss All */}
          {activeAlerts.length > 0 && (
            <button
              onClick={() => setDismissedAlerts(activeAlerts.map((a: any) => a.id))}
              className="p-2 text-xs text-[#6B7280] hover:text-[#111827] cursor-pointer"
            >
              Dismiss All
            </button>
          )}

          {/* Alerts List */}
          <div className="p-4 pt-0 max-h-[60vh] overflow-y-auto">
            {activeAlerts.length === 0 && (
              <div className="p-6 text-center text-[#6B7280]">
                <Check className="h-6 w-6 mx-auto mb-3 opacity-50" />
                <p>All caught up — no pending payments or approvals.</p>
              </div>
            )}

            {activeAlerts.map((alert) => {
              const isDismissed = dismissedAlerts.includes(alert.id);
              if (isDismissed) return null;

              // Render based on severity
              const renderAlert = () => {
                const getBadgeClass = (severity: string) => {
                  switch (severity) {
                    case "high": return "bg-[#FAFAFA] border-b border-[#E4E4E7] px-4 py-3 rounded-t-lg";
                    case "medium": return "bg-[#FAFAFA] border-b border-[#E4E4E7] px-4 py-3 rounded-t-lg";
                    case "info": return "bg-[#FAFAFA] border-b border-[#E4E4E7] px-4 py-3 rounded-t-lg";
                    default: return "";
                  }
                };

                const getSeverityColor = (severity: string) => {
                  switch (severity) {
                    case "high": return "#DC2626";
                    case "medium": return "#F59E0B";
                    case "info": return "#18181B";
                    default: return "#6B7280";
                  }
                };

                const dotClass = `w-2 h-2 rounded-full flex-shrink-0`;
                const dotColor = getSeverityColor(alert.severity);

                const baseClasses = "flex items-start gap-3";
                const titleClasses = "font-medium text-[111827] truncate";
                const subtitleClasses = "text-xs text-[6B7280] truncate";
                const descClasses = "text-xs text-[111827] mt-1 line-clamp-2";

                switch (alert.severity) {
                  case "high": {
                    return (
                      <div
                        key={alert.id}
                        className="alert-item bg-[#FAFAFA] border-b border-[#E4E4E7] px-4 py-3 rounded-t-lg"
                      >
                        <div className={baseClasses}>
                          <span className={`${dotClass} ${dotColor}`} />
                          <div className="flex-1 min-w-0">
                            <p className={titleClasses}>{alert.title}</p>
                            <p className={subtitleClasses}>{alert.subtitle}</p>
                          </div>
                        </div>
                        <p className={descClasses}>{alert.description}</p>
                        <div className="mt-2 flex gap-2">
                          {/* Resolve Link */}
                          <a
                            href={alert.action || "#"}
                            className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150 text-sm text-[#18181B] flex items-center gap-1"
                            title="Go to {alert.title}"
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                            Resolve
                          </a>

                          {/* Dismiss Button */}
                          <button
                            onClick={() => dismissAlert(alert.id)}
                            className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150 text-sm text-[DC2626] flex items-center gap-1"
                            title="Dismiss"
                          >
                            <X className="h-3.5 w-3.5 text-[DC2626]" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    );
                  }

                  case "medium": {
                    return (
                      <div
                        key={alert.id}
                        className="alert-item bg-[#FAFAFA] border-b border-[#E4E4E7] px-4 py-3 rounded-t-lg"
                      >
                        <div className={baseClasses}>
                          <span className={`${dotClass} ${dotColor}`} />
                          <div className="flex-1 min-w-0">
                            <p className={titleClasses}>{alert.title}</p>
                            <p className={subtitleClasses}>{alert.subtitle}</p>
                          </div>
                        </div>
                        <p className={descClasses}>{alert.description}</p>
                        <div className="mt-2 flex gap-2">
                          {/* Resolve Link */}
                          <a
                            href={alert.action || "#"}
                            className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150 text-sm text-[#18181B] flex items-center gap-1"
                            title="Go to {alert.title}"
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                            Resolve
                          </a>

                          {/* Dismiss Button */}
                          <button
                            onClick={() => dismissAlert(alert.id)}
                            className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150 text-sm text-[DC2626] flex items-center gap-1"
                            title="Dismiss"
                          >
                            <X className="h-3.5 w-3.5 text-[DC2626]" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    );
                  }

                  case "info": {
                    return (
                      <div
                        key={alert.id}
                        className="alert-item bg-[#FAFAFA] border-b border-[#E4E4E7] px-4 py-3 rounded-t-lg"
                      >
                        <div className={baseClasses}>
                          <span className="w-2 h-2 rounded-full bg-[18181B] flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className={titleClasses}>{alert.title}</p>
                            <p className={subtitleClasses}>{alert.subtitle}</p>
                          </div>
                        </div>
                        <p className={descClasses}>{alert.description}</p>
                        <div className="mt-2 flex gap-2">
                          {/* Resolve Link */}
                          <a
                            href={alert.action || "#"}
                            className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150 text-sm text-[18181B] flex items-center gap-1"
                            title="Go to {alert.title}"
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                            Resolve
                          </a>

                          {/* Dismiss Button */}
                          <button
                            onClick={() => dismissAlert(alert.id)}
                            className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150 text-sm text-[DC2626] flex items-center gap-1"
                            title="Dismiss"
                          >
                            <X className="h-3.5 w-3.5 text-[DC2626]" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    );
                  }

                  default:
                    return null;
                }
              };

              return (
                <motion.div
                  key={alert.id}
                  className="mb-2"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ type: "tween", duration: 0.15 }}
                >
                  {renderAlert()}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Dashboard Page ---------- */
export default function DashboardPage() {
  const router = useRouter();
  const finance = useFinance();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const selectedMonth = new Date().toISOString().slice(0, 7);

  // Available Cash Balance with proper coercion
  const totalDeposits = (finance.deposits || [])
    .filter((d: any) => d.status === "completed")
    .reduce((sum: number, d: any) => sum + (Number(d.amount) || 0), 0);

  const totalWithdrawals = (finance.withdrawals || [])
    .filter((w: any) => w.status === "completed")
    .reduce((sum: number, w: any) => sum + (Number(w.amount) || 0), 0);

  const totalLoanDisbursed = (finance.loans || [])
    .filter((l: any) => l.status === "active")
    .reduce((sum: number, l: any) => sum + (Number(l.principalAmount) || 0), 0);

  const totalLoanRepayments = (finance.repayments || [])
    .filter((r: any) => r.status === "completed")
    .reduce((sum: number, r: any) => sum + (Number(r.totalPayment) || 0), 0);

  const totalExpenses = (finance.expenses || [])
    .filter((e: any) => e.status === "paid")
    .reduce((sum: number, e: any) => sum + (Number(e.amount) || 0), 0);

  const availableCashBalance = totalDeposits + totalLoanRepayments - (totalWithdrawals + totalLoanDisbursed + totalExpenses);

  const isNegative = availableCashBalance < 0;
  const balanceColor = isNegative ? "bg-rose-50 text-[DC2626]" : "bg-emerald-50 text-[16A34A]";

  const totalMembers = finance.totalMembers;
  const totalDepositsVal = finance.totalDeposits;
  const totalWithdrawalsVal = finance.totalWithdrawals;
  const outstandingLoans = finance.outstandingLoans;
  const interestCollected = finance.interestCollected;
  const activeLoans = finance.loans.filter((l: any) => l.status === "active").length;

  return (
    <AppShell title="Dashboard" description="Overview of your group's financial activities">
      <PageContainer>
        <header className="sticky top-0 z-20 bg-[#F8FAFC]/90 backdrop-blur-md border-b border-slate-200/60 px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open sidebar"
              className="md:hidden p-1 rounded-md hover:bg-[#F4F4F5]"
              onClick={() => window.dispatchEvent(new Event("sidebar:toggle"))}
            >
              <svg
                className="h-4 w-4 text-[#6B7280]"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5M5 10c0-5.523 4.477-10 10-10s10 4.477 10 10" />
              </svg>
            </button>
            <div>
              <h1 className="text-base font-semibold text-[#111827]">Dashboard</h1>
              <p className="text-sm text-[#6B7280]">Overview of your group's financial activities</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications bell - opens modal */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsNotificationsOpen(!isNotificationsOpen);
              }}
              className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5 text-[#6B7280]" strokeWidth={1.5} />
            </button>

            {/* Profile avatar */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E4E4E7] text-xs text-[#6B7280] tabular-nums">
              <div className="w-6 h-6 rounded-full bg-[#F4F4F5] flex items-center justify-center">
                <svg
                  className="h-3.5 w-3.5 text-[#6B7280]"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 7v6l4 2-4 2V7c0-2.208-1.792-4-4-4s-4 1.792-4 4v2c0 1.555.998 2.208 2 1.8v5c0 .656.274.982.5 1.094L12 21l-5-1.5V10c0-.377.137-.542.3.458l3.5 1.875c.226.11.5.084.5-.093V8.8c1.005-.596 2-1.25 2-2v-5c0-1.105-.895-2-2-2z" />
                </svg>
              </div>
              <span className="hidden sm:block">Admin</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="px-4 pb-24">
          {/* Hero Liquidity Card */}
          <div className="bg-white rounded-2xl border border-[#E4E4E7] p-5 mb-4 shadow-none hover:border-[#D4D4D8] transition-colors duration-150">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">Available Cash Balance</p>
                <p
                  className={cn(
                    "text-2xl font-bold tabular-nums",
                    balanceColor
                  )}
                >
                  ₹{availableCashBalance.toLocaleString("en-IN")}
                </p>
                <p className="text-xs text-[#6B7280] mt-1">
                  Deposits − Withdrawals − Active Loans
                </p>
              </div>
              <div className="flex items-center gap-2 text-[16A34A]">
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path
                    d="M12 2L2 7l10 5 10-5-10-5zM2 7l10 5 10-5M2 12l10 5 10-5M2 17l10 5 10-5"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* 2-Column Metric Grid */}
          <div className="bg-white rounded-2xl border border-[#E4E4E7] p-4 shadow-none hover:border-[#D4D4D8] transition-colors duration-150">
            <div className="grid grid-cols-2 gap-3">
              {/* Total Deposits */}
              <div className="p-3.5 rounded-lg border border-[#E4E4E7]">
                <p className="text-[10px] uppercase tracking-wider text-[#6B7280] font-medium mb-1.5">Total Deposits</p>
                <p className="text-lg font-bold tabular-nums text-[#111827]">
                  ₹{totalDepositsVal.toLocaleString("en-IN")}
                </p>
              </div>

              {/* Total Withdrawals */}
              <div className="p-3.5 rounded-lg border border-[#E4E4E7]">
                <p className="text-[10px] uppercase tracking-wider text-[#6B7280] font-medium mb-1.5">Total Withdrawals</p>
                <p className="text-lg font-bold tabular-nums text-[#111827]">
                  ₹{totalWithdrawalsVal.toLocaleString("en-IN")}
                </p>
              </div>

              {/* Outstanding Loans */}
              <div className="p-3.5 rounded-lg border border-[#E4E4E7]">
                <p className="text-[10px] uppercase tracking-wider text-[#6B7280] font-medium mb-1.5">Outstanding Loans</p>
                <p className="text-lg font-bold tabular-nums text-[#111827]">
                  ₹{outstandingLoans.toLocaleString("en-IN")}
                </p>
              </div>

              {/* Interest Collected */}
              <div className="p-3.5 rounded-lg border border-[#E4E4E7]">
                <p className="text-[10px] uppercase tracking-wider text-[#6B7280] font-medium mb-1.5">Interest Collected</p>
                <p className="text-lg font-bold tabular-nums text-[#111827]">
                  ₹{interestCollected.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {/* 3rd row: Total Members & Active Loans */}
            <div className="grid grid-cols-2 gap-3 mt-3">
              {/* Total Members */}
              <div className="p-3.5 rounded-lg border border-[#E4E4E7]">
                <p className="text-[10px] uppercase tracking-wider text-[#6B7280] font-medium mb-1.5">Total Members</p>
                <p className="text-lg font-bold tabular-nums text-[#111827]">
                  {totalMembers}
                </p>
              </div>

              {/* Active Loans */}
              <div className="p-3.5 rounded-lg border border-[#E4E4E7]">
                <p className="text-[10px] uppercase tracking-wider text-[#6B7280] font-medium mb-1.5">Active Loans</p>
                <p className="text-lg font-bold tabular-nums text-[#111827]">
                  {activeLoans}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Financial Overview Chart */}
        <div className="mt-4 bg-white rounded-2xl border border-[#E4E4E7] p-4 shadow-none hover:border-[#D4D4D8] transition-colors duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h3 className="text-sm font-medium text-[#111827]">Financial Overview</h3>

            <select
              className="text-sm rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#18181B] transition-colors duration-150 hover:border-[#D4D4D8]"
            >
              <option value="last6">Last 6 Months</option>
              <option value="thisYear">This Year</option>
              <option value="allTime">All Time</option>
            </select>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: "Deposits", value: totalDeposits },
                  { name: "Withdrawals", value: totalWithdrawalsVal },
                  { name: "Loans", value: totalLoanDisbursed },
                  { name: "Repayments", value: totalLoanRepayments },
                  { name: "Expenses", value: totalExpenses },
                ]}
                barGap={2}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#6B7280" }}
                  axisLine={{ stroke: "#E4E4E7" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(value: number) =>
                    value >= 100000 ? `रु.${(value / 100000).toFixed(1)}L` : `रु.${(value / 1000).toFixed(0)}k`
                  }
                  tick={{ fontSize: 10, fill: "#6B7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F172A",
                    border: "none",
                    borderRadius: "8px",
                    color: "#FFFFFF",
                    fontSize: "12px",
                  }}
                  formatter={(value: any) => [`रु. ${Number(value).toLocaleString("en-IN")}`, "Amount"]}
                  cursor={{ fill: "rgba(0,0,0,0.05)" }}
                />
                <Bar dataKey="value" fill="#0F172A" radius={[4, 4, 0, 0]} name="Amount" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="mt-4 bg-white rounded-2xl border border-[#E4E4E7] p-4 shadow-none hover:border-[#D4D4D8] transition-colors duration-150">
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#E4E4E7]">
            <h3 className="text-sm font-medium text-[#111827]">Recent Transactions</h3>
            <a
              href="/transactions"
              className="text-xs text-[#6B7280] hover:text-[#111827] transition-colors duration-150"
            >
              View all
            </a>
          </div>

          <div className="divide-y divide-[#F4F4F5]">
            {finance.transactions?.length === 0 ? (
              <div className="px-5 py-8 text-center text-[#6B7280] text-sm">
                No transactions found
              </div>
            ) : (
              finance.transactions?.map((t: any) => (
                <div
                  key={t.id || t.transactionId}
                  className="flex items-center justify-between px-5 py-3 hover:bg-[#FAFAFA] transition-colors duration-150"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#F4F4F5] flex items-center justify-center text-xs font-medium text-[#6B7280]">
                      {(t.memberName || "TX").charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#111827]">{t.description}</p>
                      <p className="text-xs text-[#6B7280] tabular-nums">
                        {t.transactionId || t.id} · {t.date}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p
                      className={cn(
                        "text-sm font-medium tabular-nums",
                        t.credit > 0 ? "text-[059669]" : "text-[DC2626]"
                      )}
                    >
                      {t.credit > 0 ? `+₨ ${t.credit.toLocaleString("en-IN")}` : `-₨ ${t.debit.toLocaleString("en-IN")}`}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}