"use client";

import { useState } from "react";
import { ArrowLeft, Edit, Phone, Calendar, User } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, getInitials } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/shared/Badges";
import { Card } from "@/components/ui/Dialog";
import { useFinance } from "@/lib/FinanceContext";

export default function MemberDetailsPage() {
  const params = useParams();
  const finance = useFinance();
  const memberId = params.id as string;
  const member = finance.members.find((m) => m.id === memberId);
  const [activeTab, setActiveTab] = useState("overview");

  if (!member) {
    return (
      <AppShell title="Member Not Found">
        <PageContainer>
          <div className="p-6">
            <p className="text-secondary-text">Member not found.</p>
            <Link href="/members">
              <Button variant="outline" className="mt-4">Back to Members</Button>
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  const memberDeposits = finance.getMemberDeposits(member?.id || "");
  const memberWithdrawals = finance.getMemberWithdrawals(member?.id || "");
  const memberLoans = finance.getMemberLoans(member?.id || "");
  const memberRepayments = finance.repayments.filter((r) => r.memberId === member?.id);
  const memberTransactions = finance.getMemberTransactions(member?.id || "");

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "deposits", label: "Deposits" },
    { id: "withdrawals", label: "Withdrawals" },
    { id: "loans", label: "Loans" },
    { id: "repayments", label: "Repayments" },
    { id: "transactions", label: "Transactions" },
  ];

  return (
    <AppShell title={member.fullName} description="Member profile and financial history.">
      <PageContainer>
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <Link href="/members">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
            </Link>
          </div>

          {/* Profile header */}
          <div className="bg-white rounded-lg border border-border p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center overflow-hidden border border-border">
                  {member.photo ? (
                    <img src={member.photo} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl font-medium">{getInitials(member.fullName)}</span>
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-main-text">{member.fullName}</h2>
                  <p className="text-sm text-secondary-text flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5" /> {member.phone}
                  </p>
                  <p className="text-xs text-secondary-text flex items-center gap-2 mt-0.5">
                    <User className="h-3.5 w-3.5" /> {member.memberId}
                    <Calendar className="h-3.5 w-3.5 ml-2" /> Joined {formatDate(member.dateJoined)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={member.status} />
                <Button variant="outline" size="sm">
                  <Edit className="h-3.5 w-3.5" /> Edit
                </Button>
              </div>
            </div>
          </div>

          {/* Financial summary */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Card>
              <p className="text-xs text-secondary-text">Total Deposits</p>
              <p className="text-lg font-semibold money-amount mt-1">{formatCurrency(finance.getMemberTotalDeposits(member?.id || ""))}</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Total Withdrawals</p>
              <p className="text-lg font-semibold money-amount mt-1">{formatCurrency(finance.getMemberWithdrawals(member?.id || "").reduce((s, w) => s + (Number(w.amount) || 0), 0))}</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Current Savings</p>
              <p className="text-lg font-semibold money-amount mt-1">{formatCurrency(finance.getMemberTotalDeposits(member?.id || "") - finance.getMemberWithdrawals(member?.id || "").reduce((s, w) => s + (Number(w.amount) || 0), 0))}</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Active Loan</p>
              <p className="text-lg font-semibold money-amount mt-1">{formatCurrency(finance.getMemberActiveLoans(member?.id || "").reduce((s, l) => s + (Number(l.principalAmount) || 0), 0))}</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Outstanding Loan</p>
              <p className="text-lg font-semibold money-amount mt-1">{formatCurrency(finance.getMemberOutstandingLoan(member?.id || ""))}</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Total Repayments</p>
              <p className="text-lg font-semibold money-amount mt-1">{formatCurrency(finance.getMemberTransactions(member?.id || "").filter((t) => t.type === "loan_repayment").reduce((s, t) => s + (Number(t.credit) || 0), 0))}</p>
            </Card>
          </div>

          {/* Tabs */}
          <div className="border-b border-border">
            <div className="flex gap-1 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-secondary-text hover:text-main-text"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab content */}
          <div>
            {activeTab === "overview" && (
              <Card>
                <p className="text-sm text-secondary-text">
                  Member overview. Detailed financial history is available in the other tabs.
                </p>
              </Card>
            )}
            {activeTab === "deposits" && (
              <div className="bg-white rounded-lg border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Amount</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Date</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Method</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberDeposits.length === 0 ? (
                      <tr><td colSpan={4} className="px-4 py-6 text-center text-secondary-text">No deposits found.</td></tr>
                    ) : (
                      memberDeposits.map((d) => (
                        <tr key={d.id} className="border-t border-border">
                          <td className="px-4 py-3 money-amount">{formatCurrency(d.amount)}</td>
                          <td className="px-4 py-3">{formatDate(d.depositDate)}</td>
                          <td className="px-4 py-3">{d.paymentMethod}</td>
                          <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {activeTab === "withdrawals" && (
              <div className="bg-white rounded-lg border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Amount</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Date</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Method</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberWithdrawals.length === 0 ? (
                      <tr><td colSpan={4} className="px-4 py-6 text-center text-secondary-text">No withdrawals found.</td></tr>
                    ) : (
                      memberWithdrawals.map((w) => (
                        <tr key={w.id} className="border-t border-border">
                          <td className="px-4 py-3 money-amount">{formatCurrency(w.amount)}</td>
                          <td className="px-4 py-3">{formatDate(w.withdrawalDate)}</td>
                          <td className="px-4 py-3">{w.paymentMethod}</td>
                          <td className="px-4 py-3"><StatusBadge status={w.status} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {activeTab === "loans" && (
              <div className="bg-white rounded-lg border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Loan ID</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Principal</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Interest Rate</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Outstanding</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberLoans.length === 0 ? (
                      <tr><td colSpan={5} className="px-4 py-6 text-center text-secondary-text">No loans found.</td></tr>
                    ) : (
                      memberLoans.map((l) => (
                        <tr key={l.id} className="border-t border-border">
                          <td className="px-4 py-3">
                            <Link href={`/loans/${l.id}`} className="text-primary hover:underline">{l.loanId}</Link>
                          </td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(l.principalAmount)}</td>
                          <td className="px-4 py-3">{l.interestRate}%</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(l.outstandingPrincipal + l.outstandingInterest)}</td>
                          <td className="px-4 py-3"><StatusBadge status={l.status} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {activeTab === "repayments" && (
              <div className="bg-white rounded-lg border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Repayment ID</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Total Payment</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Principal</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Interest</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberRepayments.length === 0 ? (
                      <tr><td colSpan={5} className="px-4 py-6 text-center text-secondary-text">No repayments found.</td></tr>
                    ) : (
                      memberRepayments.map((r) => (
                        <tr key={r.id} className="border-t border-border">
                          <td className="px-4 py-3">{r.repaymentId}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(r.totalPayment)}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(r.principalPaid)}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(r.interestPaid)}</td>
                          <td className="px-4 py-3">{formatDate(r.paymentDate)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {activeTab === "transactions" && (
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
                    {memberTransactions.length === 0 ? (
                      <tr><td colSpan={4} className="px-4 py-6 text-center text-secondary-text">No transactions found.</td></tr>
                    ) : (
                      memberTransactions.map((t) => (
                        <tr key={t.id} className="border-t border-border">
                          <td className="px-4 py-3">{t.type}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(t.credit)}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(t.debit)}</td>
                          <td className="px-4 py-3">{formatDate(t.date)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}