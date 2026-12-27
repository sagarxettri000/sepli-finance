"use client";

import { useState, useRef } from "react";
import { FileBarChart, Download, FileText, FileSpreadsheet, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, formatTransactionType } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Dialog";
import { useFinance } from "@/lib/FinanceContext";
import { StatusBadge } from "@/components/shared/Badges";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";

const reportCategories = [
  { id: "financial-summary", label: "Financial Summary" },
  { id: "member-reports", label: "Member Reports" },
  { id: "loan-reports", label: "Loan Reports" },
  { id: "interest-reports", label: "Interest Reports" },
  { id: "transaction-reports", label: "Transaction Reports" },
];

const dateRangeOptions = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
  { value: "allTime", label: "All Time" },
];

// Hybrid save helper for Capacitor (native Android) and web browser
async function saveAndOpenFile(
  data: Blob | string,
  filename: string,
  mimeType: string
): Promise<void> {
  const isNative = Capacitor.isNativePlatform();

  if (isNative) {
    // Convert blob to base64 if needed
    let base64Data: string;
    if (data instanceof Blob) {
      base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          // Strip data URL prefix
          const base64 = result.split(",")[1] || result;
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(data);
      });
    } else {
      base64Data = data;
    }

    // Write to cache directory
    const result = await Filesystem.writeFile({
      path: filename,
      data: base64Data,
      directory: Directory.Cache,
      recursive: true,
    });

    // Share so user can save/open
    await Share.share({
      title: filename,
      url: result.uri,
      dialogTitle: `Save ${filename}`,
    });
  } else {
    // Web browser: trigger download via Blob + object URL
    const blob = data instanceof Blob ? data : new Blob([data], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

export default function ReportsPage() {
  const finance = useFinance();
  const [activeCategory, setActiveCategory] = useState("financial-summary");
  const [dateRange, setDateRange] = useState("monthly");
  const [startDate, setStartDate] = useState("2025-01-01");
  const [endDate, setEndDate] = useState("2025-12-31");
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  const totalDeposits = finance.totalDeposits;
  const totalWithdrawals = finance.totalWithdrawals;
  const totalLoans = finance.loans.reduce((s: number, l: any) => s + (Number(l.principalAmount) || 0), 0);
  const totalRepayments = finance.repayments.reduce((s: number, r: any) => s + (Number(r.totalPayment) || 0), 0);
  const totalExpenses = finance.totalExpenses;
  const openingBalance = 0;
  const closingBalance = finance.availableCashBalance;

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3000);
  };

  const getDateRangeLabel = (): string => {
    switch (dateRange) {
      case "monthly": return "Monthly";
      case "quarterly": return "Quarterly";
      case "yearly": return "Yearly";
      case "allTime": return "All Time";
      default: return dateRange;
    }
  };

  const getActiveTabLabel = (): string => {
    return reportCategories.find((c) => c.id === activeCategory)?.label || "Financial Summary";
  };

  const getReportData = (): { headers: string[]; rows: (string | number)[][] } => {
    switch (activeCategory) {
      case "financial-summary":
        return {
          headers: ["Metric", "Amount (NPR)"],
          rows: [
            ["Opening Balance", openingBalance],
            ["Total Deposits", totalDeposits],
            ["Total Withdrawals", totalWithdrawals],
            ["Loans Issued", totalLoans],
            ["Loan Repayments", totalRepayments],
            ["Expenses", totalExpenses],
            ["Other Income", 0],
            ["Closing Cash Balance", closingBalance],
          ],
        };
      case "member-reports":
        return {
          headers: ["Member ID", "Name", "Total Savings (NPR)", "Outstanding Loan (NPR)", "Status"],
          rows: finance.members.map((m: any) => [
            m.memberId,
            m.fullName,
            finance.getMemberTotalDeposits(m.id),
            finance.getMemberOutstandingLoan(m.id),
            m.status,
          ]),
        };
      case "loan-reports":
        return {
          headers: ["Loan ID", "Member", "Principal (NPR)", "Outstanding (NPR)", "Status"],
          rows: finance.loans.map((l: any) => [
            l.loanId,
            l.memberName,
            l.principalAmount,
            l.outstandingPrincipal + l.outstandingInterest,
            l.status,
          ]),
        };
      case "interest-reports":
        return {
          headers: ["Metric", "Amount (NPR)"],
          rows: [
            ["Interest Expected", finance.loans.reduce((s: number, l: any) => s + (Number(l.estimatedInterest) || 0), 0)],
            ["Interest Collected", finance.repayments.reduce((s: number, r: any) => s + (Number(r.interestPaid) || 0), 0)],
            ["Interest Outstanding", finance.loans.reduce((s: number, l: any) => s + (Number(l.outstandingInterest) || 0), 0)],
          ],
        };
      case "transaction-reports":
        return {
          headers: ["Type", "Credit (NPR)", "Debit (NPR)", "Date"],
          rows: finance.transactions.slice(0, 50).map((t: any) => [
            formatTransactionType(t.type),
            t.credit > 0 ? t.credit : 0,
            t.debit > 0 ? t.debit : 0,
            formatDate(t.date),
          ]),
        };
      default:
        return { headers: [], rows: [] };
    }
  };

  const handleExportPDF = async () => {
    setIsExportingPDF(true);
    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const tabLabel = getActiveTabLabel();
      const dateLabel = getDateRangeLabel();
      const now = new Date();
      const timestamp = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

      // Header
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text(`SEPLI FINANCE — ${tabLabel}`, 14, 20);

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(`Generated: ${timestamp}`, 14, 28);
      doc.text(`Date Range: ${dateLabel}`, 14, 34);

      // Table
      const { headers, rows } = getReportData();
      autoTable(doc, {
        head: [headers],
        body: rows.map((row) => row.map((cell) => {
          if (typeof cell === "number") {
            return `NPR ${cell.toLocaleString("en-IN")}`;
          }
          return String(cell);
        })),
        startY: 42,
        headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: "bold" },
        styles: { fontSize: 9, cellPadding: 3 },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: 14, right: 14 },
      });

      const filename = `SEPLI_FINANCE_${tabLabel.replace(/\s+/g, "_")}_${dateLabel.replace(/\s+/g, "")}.pdf`;
      const blob = doc.output("blob");
      await saveAndOpenFile(blob, filename, "application/pdf");
      showToast(`Saved ${filename}`);
    } catch (err) {
      console.error("PDF export error:", err);
      showToast("PDF export failed. Please try again.");
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleExportExcel = async () => {
    setIsExportingExcel(true);
    try {
      const tabLabel = getActiveTabLabel();
      const dateLabel = getDateRangeLabel();
      const { headers, rows } = getReportData();

      // Build worksheet data with headers
      const wsData = [headers, ...rows];
      const ws = XLSX.utils.aoa_to_sheet(wsData);

      // Set column widths
      ws["!cols"] = headers.map(() => ({ wch: 22 }));

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, tabLabel.substring(0, 31));

      const filename = `SEPLI_FINANCE_${tabLabel.replace(/\s+/g, "_")}_${dateLabel.replace(/\s+/g, "")}.xlsx`;

      // Generate as base64 for Capacitor compatibility, or trigger download for web
      const isNative = Capacitor.isNativePlatform();
      if (isNative) {
        const wbout = XLSX.write(wb, { bookType: "xlsx", type: "base64" });
        await saveAndOpenFile(wbout, filename, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      } else {
        XLSX.writeFile(wb, filename);
      }
      showToast(`Saved ${filename}`);
    } catch (err) {
      console.error("Excel export error:", err);
      showToast("Excel export failed. Please try again.");
    } finally {
      setIsExportingExcel(false);
    }
  };

  return (
    <AppShell title="Reports" description="Financial reports and analysis.">
      <PageContainer>
        <div className="p-6 space-y-4">
          {/* Clean Action Toolbar - single title via AppShell header, no duplicate */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {/* Horizontal Scrollable Filter Pills */}
            <div className="overflow-x-auto no-scrollbar flex gap-2 pb-1">
              {reportCategories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCategory(c.id)}
                  className={cn(
                    "px-3 py-1.5 text-xs rounded-full border transition-colors whitespace-nowrap shrink-0",
                    activeCategory === c.id
                      ? "bg-[#0F172A] text-white border-[#0F172A]"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Date Range + Export Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#0F172A] transition-colors duration-150 hover:border-slate-300"
              >
                {dateRangeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>

              {dateRange === "custom" && (
                <>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 bg-white"
                  />
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 bg-white"
                  />
                </>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportPDF}
                disabled={isExportingPDF}
                className="bg-white border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 active:scale-[0.98] transition-all duration-150 flex items-center gap-1.5"
              >
                {isExportingPDF ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileText className="h-3.5 w-3.5 text-[#DC2626]" />
                )}
                {isExportingPDF ? "Generating PDF..." : "Export PDF"}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportExcel}
                disabled={isExportingExcel}
                className="bg-white border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 active:scale-[0.98] transition-all duration-150 flex items-center gap-1.5"
              >
                {isExportingExcel ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileSpreadsheet className="h-3.5 w-3.5 text-[#059669]" />
                )}
                {isExportingExcel ? "Generating Excel..." : "Export Excel"}
              </Button>
            </div>
          </div>

          <Card>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-main-text">
                  {reportCategories.find((c) => c.id === activeCategory)?.label}
                </h3>
                <p className="text-xs text-secondary-text">
                  Generated: 27 Dec 2026
                </p>
              </div>

              {activeCategory === "financial-summary" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="bg-muted rounded-md p-3">
                      <p className="text-xs text-secondary-text">Opening Balance</p>
                      <p className="text-lg font-semibold money-amount">{formatCurrency(openingBalance)}</p>
                    </div>
                    <div className="bg-muted rounded-md p-3">
                      <p className="text-xs text-secondary-text">Total Deposits</p>
                      <p className="text-lg font-semibold money-amount">{formatCurrency(totalDeposits)}</p>
                    </div>
                    <div className="bg-muted rounded-md p-3">
                      <p className="text-xs text-secondary-text">Total Withdrawals</p>
                      <p className="text-lg font-semibold money-amount">{formatCurrency(totalWithdrawals)}</p>
                    </div>
                    <div className="bg-muted rounded-md p-3">
                      <p className="text-xs text-secondary-text">Loans Issued</p>
                      <p className="text-lg font-semibold money-amount">{formatCurrency(totalLoans)}</p>
                    </div>
                    <div className="bg-muted rounded-md p-3">
                      <p className="text-xs text-secondary-text">Loan Repayments</p>
                      <p className="text-lg font-semibold money-amount">{formatCurrency(totalRepayments)}</p>
                    </div>
                    <div className="bg-muted rounded-md p-3">
                      <p className="text-xs text-secondary-text">Expenses</p>
                      <p className="text-lg font-semibold money-amount">{formatCurrency(totalExpenses)}</p>
                    </div>
                    <div className="bg-muted rounded-md p-3">
                      <p className="text-xs text-secondary-text">Other Income</p>
                      <p className="text-lg font-semibold money-amount">{formatCurrency(0)}</p>
                    </div>
                    <div className="bg-muted rounded-md p-3">
                      <p className="text-xs text-secondary-text">Closing Cash Balance</p>
                      <p className="text-lg font-semibold money-amount">{formatCurrency(closingBalance)}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeCategory === "member-reports" && (
                <div className="bg-white rounded-lg border border-border overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Member ID</th>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Name</th>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Total Savings</th>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Outstanding Loan</th>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {finance.members.map((m: any) => (
                        <tr key={m.id} className="border-t border-border">
                          <td className="px-4 py-3">{m.memberId}</td>
                          <td className="px-4 py-3">{m.fullName}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(finance.getMemberTotalDeposits(m.id))}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(finance.getMemberOutstandingLoan(m.id))}</td>
                          <td className="px-4 py-3"><StatusBadge status={m.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeCategory === "loan-reports" && (
                <div className="bg-white rounded-lg border border-border overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Loan ID</th>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Member</th>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Principal</th>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Outstanding</th>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {finance.loans.map((l: any) => (
                        <tr key={l.id} className="border-t border-border">
                          <td className="px-4 py-3">{l.loanId}</td>
                          <td className="px-4 py-3">{l.memberName}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(l.principalAmount)}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(l.outstandingPrincipal + l.outstandingInterest)}</td>
                          <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeCategory === "interest-reports" && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="bg-muted rounded-md p-3">
                    <p className="text-xs text-secondary-text">Interest Expected</p>
                    <p className="text-lg font-semibold money-amount">{formatCurrency(finance.loans.reduce((s: number, l: any) => s + (Number(l.estimatedInterest) || 0), 0))}</p>
                  </div>
                  <div className="bg-muted rounded-md p-3">
                    <p className="text-xs text-secondary-text">Interest Collected</p>
                    <p className="text-lg font-semibold money-amount">{formatCurrency(finance.repayments.reduce((s: number, r: any) => s + (Number(r.interestPaid) || 0), 0))}</p>
                  </div>
                  <div className="bg-muted rounded-md p-3">
                    <p className="text-xs text-secondary-text">Interest Outstanding</p>
                    <p className="text-lg font-semibold money-amount">{formatCurrency(finance.loans.reduce((s: number, l: any) => s + (Number(l.outstandingInterest) || 0), 0))}</p>
                  </div>
                </div>
              )}

              {activeCategory === "transaction-reports" && (
                <div className="bg-white rounded-lg border border-border overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Type</th>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Credit</th>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Debit</th>
                        <th className="px-4 py-3 text-left font-medium text-secondary-text">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {finance.transactions.slice(0, 20).map((t: any) => (
                        <tr key={t.id} className="border-t border-border">
                          <td className="px-4 py-3">{formatTransactionType(t.type)}</td>
                          <td className="px-4 py-3 money-amount">{t.credit > 0 ? formatCurrency(t.credit) : "—"}</td>
                          <td className="px-4 py-3 money-amount">{t.debit > 0 ? formatCurrency(t.debit) : "—"}</td>
                          <td className="px-4 py-3">{formatDate(t.date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </Card>
        </div>
      </PageContainer>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0F172A] text-white px-4 py-2.5 rounded-lg shadow-lg text-sm font-medium transition-all duration-300">
          {toastMessage}
        </div>
      )}
    </AppShell>
  );
}