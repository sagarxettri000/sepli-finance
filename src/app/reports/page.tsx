"use client";

import { useState } from "react";
import { FileBarChart, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, formatTransactionType } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Dialog";
import { useFinance } from "@/lib/FinanceContext";
import { StatusBadge } from "@/components/shared/Badges";

const reportCategories = [
  { id: "financial-summary", label: "Financial Summary" },
  { id: "member-reports", label: "Member Reports" },
  { id: "loan-reports", label: "Loan Reports" },
  { id: "interest-reports", label: "Interest Reports" },
  { id: "transaction-reports", label: "Transaction Reports" },
];

export default function ReportsPage() {
  const finance = useFinance();
  const [activeCategory, setActiveCategory] = useState("financial-summary");
  const [dateRange, setDateRange] = useState("monthly");
  const [startDate, setStartDate] = useState("2025-01-01");
  const [endDate, setEndDate] = useState("2025-12-31");

  const totalDeposits = finance.totalDeposits;
  const totalWithdrawals = finance.totalWithdrawals;
  const totalLoans = finance.loans.reduce((s, l) => s + (Number(l.principalAmount) || 0), 0);
  const totalRepayments = finance.repayments.reduce((s, r) => s + (Number(r.totalPayment) || 0), 0);
  const totalExpenses = finance.totalExpenses;
  const openingBalance = 0;
  // Closing cash balance must match the dashboard's available cash balance formula
  // so that all pages report the same number for the same data.
  const closingBalance = finance.availableCashBalance;

  const handleExport = (format: string) => {
    alert(`Exporting report as ${format} (demonstration only)`);
  };

  return (
    <AppShell title="Reports" description="Financial reports and analysis.">
      <PageContainer>
        <div className="p-6 space-y-4">
          <PageHeader title="Reports" description="Financial reports and analysis.">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => handleExport("PDF")}>
                <Download className="h-3.5 w-3.5" /> Export PDF
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleExport("Excel")}>
                <Download className="h-3.5 w-3.5" /> Export Excel
              </Button>
            </div>
          </PageHeader>

          <div className="flex flex-wrap gap-2">
            {reportCategories.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={cn(
                  "px-3 py-1.5 text-xs rounded-md border transition-colors",
                  activeCategory === c.id ? "bg-primary text-white border-primary" : "border-border text-secondary-text hover:bg-border"
                )}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="text-xs text-secondary-text mr-2">Date Range:</label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-md border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            {dateRange === "custom" && (
              <>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-3 py-1.5 text-sm rounded-md border border-border bg-white"
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-3 py-1.5 text-sm rounded-md border border-border bg-white"
                />
              </>
            )}
          </div>

          <Card>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-main-text">
                  {reportCategories.find((c) => c.id === activeCategory)?.label}
                </h3>
                <p className="text-xs text-secondary-text">
                  Generated: 26 Dec 2026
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
                      {finance.members.map((m) => (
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
                      {finance.loans.map((l) => (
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
                    <p className="text-lg font-semibold money-amount">{formatCurrency(finance.loans.reduce((s, l) => s + (Number(l.estimatedInterest) || 0), 0))}</p>
                  </div>
                  <div className="bg-muted rounded-md p-3">
                    <p className="text-xs text-secondary-text">Interest Collected</p>
                    <p className="text-lg font-semibold money-amount">{formatCurrency(finance.repayments.reduce((s, r) => s + (Number(r.interestPaid) || 0), 0))}</p>
                  </div>
                  <div className="bg-muted rounded-md p-3">
                    <p className="text-xs text-secondary-text">Interest Outstanding</p>
                    <p className="text-lg font-semibold money-amount">{formatCurrency(finance.loans.reduce((s, l) => s + (Number(l.outstandingInterest) || 0), 0))}</p>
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
                      {finance.transactions.slice(0, 20).map((t) => (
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
    </AppShell>
  );
}