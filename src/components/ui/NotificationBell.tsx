"use client";

/* eslint-disable */
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Bell, X, Check, Copy, Loader2, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFinance } from "@/lib/FinanceContext";
import { formatNPR, formatDate } from "@/lib/format";
import { motion, AnimatePresence } from "framer-motion";

interface AuditLog {
  id: string;
  activityId: string;
  administrator: string;
  action: string;
  module: string;
  recordId: string;
  dateTime: string;
  description: string;
}

// Helper: days in month
const daysInMonth = (year: number, month: number) =>
  new Date(year, month + 1, 0).getDate();

// Helper: parse YYYY-MM
const parseMonth = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return { year: y, month: m };
};

// Helper: format days remaining/overdue
const formatDays = (days: number) => {
  if (days === 0) return "Due today";
  if (days > 0) return `Due in ${days} days`;
  return `Overdue by ${Math.abs(days)} days`;
};

export function NotificationBell() {
  const finance = useFinance();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);
  const [filter, setFilter] = useState("all");
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Click outside to close popover
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Today's date for dismissal storage
  const today = useRef(new Date());

  // Load dismissed alerts from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("sepli_dismissed_alerts");
    if (stored) {
      setDismissedAlerts(JSON.parse(stored));
    }
  }, []);

  // Save dismissed alerts to localStorage on change
  useEffect(() => {
    localStorage.setItem("sepli_dismissed_alerts", JSON.stringify(dismissedAlerts));
  }, [dismissedAlerts]);

  // Helper to derive all alerts
  const deriveAlerts = (finance: any) => {
    const newAlerts: any[] = [];

    // 1. Loan Installment Alerts
    // eslint-disable-next-line react-compiler
    deriveLoanInstallmentAlerts(finance, newAlerts);

    // 2. Unpaid Monthly Collection Alerts
    // eslint-disable-next-line react-compiler
    deriveMonthlyCollectionAlerts(finance, newAlerts);

    // 3. Pending Approvals Alerts
    // eslint-disable-next-line react-compiler
    derivePendingApprovalsAlerts(finance, newAlerts);

    // 4. Negative Cash Balance Alert
    // eslint-disable-next-line react-compiler
    deriveNegativeCashAlert(finance, newAlerts);

    // Dismissed alerts filter
    const activeAlerts = newAlerts.filter(
      (a) => !dismissedAlerts.includes(a.id)
    );

    setAlerts(activeAlerts);
  };

  // Derive alerts when finance data changes
  useEffect(() => {
    deriveAlerts(finance);
  }, [finance, dismissedAlerts]);

  // 1. Loan Installment Alerts
  const deriveLoanInstallmentAlerts = (finance: any, alerts: any[]) => {
    const members = finance.members;
    const loans = finance.loans;
    const repayments = finance.repayments;
    const today = new Date();
    const todayStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    loans.forEach((loan: any) => {
      if (loan.status !== "active") return;

      const remainingBalance =
        (loan.outstandingPrincipal || 0) + (loan.outstandingInterest || 0);
      if (remainingBalance <= 0) return;

      const startDate = new Date(loan.startDate);
      const disbursedDay = startDate.getDate();

      // Due date for current month based on disbursed day (clamped)
      const currentYear = today.getFullYear();
      const currentMonth = today.getMonth();
      const maxDay = daysInMonth(currentYear, currentMonth);
      const dueDay = Math.min(disbursedDay, maxDay);
      const dueDate = new Date(currentYear, currentMonth, dueDay);
      const dueDateStr = formatDate(dueDate);

      // Check if loan was disbursed before this month
      const disbursedDate = new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate()
      );
      if (disbursedDate.getTime() > todayStart.getTime()) {
        // Not yet disbursed
        return;
      }

      // Check if there's a repayment in the current month for this loan
      const currentMonthRepayments = repayments.filter((r: any) => {
        const paymentDate = new Date(r.paymentDate);
        return (
          r.loanId === loan.id &&
          paymentDate.getFullYear() === currentYear &&
          paymentDate.getMonth() === currentMonth
        );
      });

      const hasPaidCurrentCycle = currentMonthRepayments.length > 0;

      if (!hasPaidCurrentCycle) {
        const daysUntilDue = dueDate.getTime() - todayStart.getTime();
        const daysDiff = Math.ceil(daysUntilDue / (1000 * 60 * 60 * 24));

        const member = members.find((m: any) => m.id === loan.memberId);

        if (daysDiff < 0) {
          // Overdue
          const overdueDays = Math.abs(daysDiff);
          alerts.push({
            id: `loan-installment-${loan.id}-overdue`,
            severity: "high",
            category: "loans",
            title: "Loan Installment Overdue",
            subtitle: `${member?.fullName} (${loan.loanId})`,
            description: `Due ${dueDateStr} · ${overdueDays} days overdue · Bal: ${formatNPR(
              remainingBalance
            )}`,
            action: `/loans?loanId=${loan.id}`,
            autoDismissOnRepayment: true,
          });
        } else if (daysDiff <= 5) {
          // Upcoming within 5 days
          alerts.push({
            id: `loan-installment-${loan.id}-upcoming`,
            severity: "medium",
            category: "loans",
            title: "Upcoming Loan Installment",
            subtitle: `${member?.fullName} (${loan.loanId})`,
            description: `Due ${formatDate(
              dueDate
            )} · ${formatDays(daysDiff)} · Bal: ${formatNPR(
              remainingBalance
            )}`,
            action: `/repayments?loanId=${loan.id}`,
            autoDismissOnRepayment: true,
          });
        }
      }
    });
  };

  // 2. Unpaid Monthly Collection Alerts
  const deriveMonthlyCollectionAlerts = (
    finance: any,
    alerts: any[]
  ) => {
    const members = finance.members;
    const selectedMonth =
      finance.selectedMonth || new Date().toISOString().slice(0, 7);

    let collectionRecords: any[] = [];
    try {
      const stored = localStorage.getItem("sepli_monthly_collections");
      if (stored) collectionRecords = JSON.parse(stored);
    } catch {}


    const unpaidMembers = members.filter((m: any) => {
      // Member is unpaid if there's no "paid" record for them this month
      const isPaid = collectionRecords.some(
        (r: any) =>
          r.memberId === m.id &&
          r.month === selectedMonth &&
          r.status === "paid"
      );
      return !isPaid;
    });

    if (unpaidMembers.length > 0) {
      const fixedAmount = Number(localStorage.getItem("sepli_monthly_fixed_amount") || 2000);
      const totalPending = unpaidMembers.length * fixedAmount;
      alerts.push({
        id: `monthly-collection-${selectedMonth}-unpaid`,
        severity: "medium",
        category: "collections",
        title: "Unpaid Monthly Collection",
        subtitle: `${unpaidMembers.length} members unpaid for ${
          selectedMonth.split("-")[1]
        }`,
        description: `${unpaidMembers.length} members unpaid for ${
          selectedMonth.split("-")[1]
        } (रु. ${totalPending.toLocaleString("en-IN")} pending)`,
        action: `/monthly-collection?filter=unpaid`,
        autoDismissOnRepayment: false,
      });
    }
  };

  // 3. Pending Approvals Alerts
  const derivePendingApprovalsAlerts = (finance: any, alerts: any[]) => {
    const pendingDeposits = finance.deposits?.filter(
      (d: any) => d.status === "pending"
    ) || [];
    const pendingWithdrawals = finance.withdrawals?.filter(
      (w: any) => w.status === "pending"
    ) || [];

    if (pendingDeposits.length > 0 || pendingWithdrawals.length > 0) {
      const totalCount = pendingDeposits.length + pendingWithdrawals.length;
      alerts.push({
        id: `pending-approvals-${totalCount}`,
        severity: "info",
        category: "approvals",
        title: "Pending Approvals",
        subtitle: `${totalCount} transaction${
          totalCount !== 1 ? "s" : ""
        } awaiting verification`,
        description: `${pendingDeposits.length} deposit${
          pendingDeposits.length !== 1 ? "s" : ""
        } and ${pendingWithdrawals.length} withdrawal${
          pendingWithdrawals.length !== 1 ? "s" : ""
        } pending approval`,
        action: `/deposits`,
        autoDismissOnRepayment: false,
      });
    }
  };

  // 4. Negative Cash Balance Alert
  const deriveNegativeCashAlert = (finance: any, alerts: any[]) => {
    // Calculate available cash balance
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

    const availableCashBalance =
      totalDeposits + totalLoanRepayments - (totalWithdrawals + totalLoanDisbursed + totalExpenses);

    if (availableCashBalance < 0) {
      alerts.push({
        id: `negative-cash`,
        severity: "high",
        category: "cash",
        title: "Negative Cash Balance",
        subtitle: "Available cash is below zero",
        description: `Deficit: -${formatNPR(
          availableCashBalance
        )}`,
        action: `/dashboard`,
        autoDismissOnRepayment: false,
      });
    }
  };

  // Copy to clipboard
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand("copy");
        return true;
      } catch {
        return false;
      } finally {
        document.body.removeChild(textArea);
      }
    }
  };

  // Copy reminder message
  const copyReminder = async (alert: any) => {
    const memberName = alert.subtitle?.match(/([^(]+)/)?.[1]?.trim() || "Member";
    const amountMatch = alert.description?.match(/रु\.?\s*([0-9,]+)/);
    const amount = amountMatch ? amountMatch[1] : "amount";
    const dueDateMatch = alert.description?.match(/Due\s+(\w+\s+\d+)/);
    const dueDate = dueDateMatch ? dueDateMatch[1] : "due date";

    const message = `Hello, this is a reminder that your installment of ₹${amount} is ${dueDate}. Please pay at your earliest convenience. -SEPLI FINANCE`;

    const success = await copyToClipboard(message);
    if (success) {
      // Show feedback via browser notification
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Reminder Copied", { body: "Viber/WhatsApp reminder copied to clipboard." });
      }
    }
    return success;
  };

  // Dismiss alert
  const dismissAlert = (alertId: string) => {
    setDismissedAlerts((prev) => [...prev, alertId]);
  };

  // Count active alerts by severity
  const alertCount = useMemo(() => {
    return alerts.length;
  }, [alerts]);

  return (
    <div className="relative">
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
        {alertCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-[10px] font-medium text-white flex items-center justify-center">
            {alertCount > 99 ? "99+" : alertCount}
          </span>
        )}
      </button>

      {/* Popover Panel */}
      {isPopoverOpen && (
        <div
          ref={containerRef}
          className="absolute right-0 top-full w-[400px] max-w-[92vw] rounded-lg bg-white border border-[#E4E4E7] z-50 shadow-none overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <AnimatePresence>
            <motion.div
              className="p-4"
              initial={{ opacity: 0, y: -4, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.97 }}
              transition={{ duration: 0.16 }}
            >
              <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-4">
                <h3 className="text-sm font-medium text-[#111827]">
                  Notifications
                  <span className="text-xs text-[#6B7280]">({alertCount})</span>
                </h3>
                <button
                  onClick={() => setIsPopoverOpen(false)}
                  className="text-[10px] text-[#6B7280] hover:text-[#111827]"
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
                      filter === tab
                        ? "bg-[#F4F4F5] text-[#111827] border-b-2 border-[#18181B]"
                        : "text-[#6B7280] hover:text-[#111827]"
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

              {/* Dismiss All Read Button */}
              {alertCount > 0 && (
                <button
                  onClick={() => setDismissedAlerts(alerts.map((a) => a.id))}
                  className="p-3 text-xs text-[#6B7280] hover:text-[#111827] cursor-pointer"
                >
                  Dismiss All Read
                </button>
              )}

              {/* Alerts List */}
              <AnimatePresence>
                {filter === "all"
                  ? alerts
                  : alerts.filter((a) => a.category === filter)
                }

                {alerts.length === 0 && (
                  <div className="p-8 text-center text-[#6B7280]">
                    <Moon className="h-6 w-6 mx-auto mb-3 opacity-50" />
                    <p>All caught up — no pending payments or approvals.</p>
                  </div>
                )}

                {alerts.map((alert) => {
                  const isDismissed =
                    dismissedAlerts.includes(alert.id);

                  if (isDismissed) return null;

                  // Group alerts by type for display
                  const renderAlert = () => {
                    switch (alert.severity) {
                      case "high":
                        return (
                          <div
                            key={alert.id}
                            className="alert-item bg-[#FAFAFA] border-b border-[#E4E4E7] px-4 py-3 rounded-t-lg"
                          >
                            <div className="flex items-start gap-3">
                              {/* Priority Dot */}
                              <span
                                className={cn(
                                  "w-2 h-2 rounded-full bg-[#DC2626] flex-shrink-0",
                                  "alert-overdue"
                                )}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-[#111827] truncate">
                                  {alert.title}
                                </p>
                                <p className="text-xs text-[#6B7280] truncate">
                                  {alert.subtitle}
                                </p>
                              </div>
                            </div>
                            <p className="text-xs text-[#111827] mt-1 line-clamp-2">
                              {alert.description}
                            </p>
                            <div className="mt-2 flex gap-2">
                              {/* Copy Reminder Button */}
                              <button
                                onClick={() => copyReminder(alert)}
                                className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150"
                                title="Copy Reminder"
                              >
                                <Copy className="h-3.5 w-3.5 text-[#18181B]" strokeWidth={1.5} />
                              </button>

                              {/* Resolve/Navigate Link */}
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
                                className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150 text-sm text-[#DC2626] flex items-center gap-1"
                                title="Dismiss"
                              >
                                <X className="h-3.5 w-3.5 text-[#DC2626]" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        );
                      case "medium":
                        return (
                          <div
                            key={alert.id}
                            className="alert-item bg-[#FAFAFA] border-b border-[#E4E4E7] px-4 py-3 rounded-t-lg"
                          >
                            <div className="flex items-start gap-3">
                              {/* Priority Dot */}
                              <span
                                className={cn(
                                  "w-2 h-2 rounded-full bg-[#F59E0B] flex-shrink-0",
                                  "alert-upcoming"
                                )}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-[#111827] truncate">
                                  {alert.title}
                                </p>
                                <p className="text-xs text-[#6B7280] truncate">
                                  {alert.subtitle}
                                </p>
                              </div>
                            </div>
                            <p className="text-xs text-[#111827] mt-1 line-clamp-2">
                              {alert.description}
                            </p>
                            <div className="mt-2 flex gap-2">
                              {/* Copy Reminder Button */}
                              <button
                                onClick={() => copyReminder(alert)}
                                className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150"
                                title="Copy Reminder"
                              >
                                <Copy className="h-3.5 w-3.5 text-[#18181B]" strokeWidth={1.5} />
                              </button>

                              {/* Resolve/Navigate Link */}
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
                                className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150 text-sm text-[#DC2626] flex items-center gap-1"
                                title="Dismiss"
                              >
                                <X className="h-3.5 w-3.5 text-[#DC2626]" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        );
                      case "info":
                        return (
                          <div
                            key={alert.id}
                            className="alert-item bg-[#FAFAFA] border-b border-[#E4E4E7] px-4 py-3 rounded-t-lg"
                          >
                            <div className="flex items-start gap-3">
                              {/* Priority Dot */}
                              <span
                                className="w-2 h-2 rounded-full bg-[#18181B] flex-shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-[#111827] truncate">
                                  {alert.title}
                                </p>
                                <p className="text-xs text-[#6B7280] truncate">
                                  {alert.subtitle}
                                </p>
                              </div>
                            </div>
                            <p className="text-xs text-[#111827] mt-1 line-clamp-2">
                              {alert.description}
                            </p>
                            <div className="mt-2 flex gap-2">
                              {/* Copy Reminder Button */}
                              <button
                                onClick={() => copyReminder(alert)}
                                className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150"
                                title="Copy Reminder"
                              >
                                <Copy className="h-3.5 w-3.5 text-[#18181B]" strokeWidth={1.5} />
                              </button>

                              {/* Resolve/Navigate Link */}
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
                                className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150 text-sm text-[#DC2626] flex items-center gap-1"
                                title="Dismiss"
                              >
                                <X className="h-3.5 w-3.5 text-[#DC2626]" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        );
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
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}