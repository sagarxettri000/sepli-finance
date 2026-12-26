"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, formatPercent } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/shared/Badges";
import { Card } from "@/components/ui/Dialog";
import { loans } from "@/mocks/loans";
import { repayments } from "@/mocks/repayments";

export default function LoanDetailsPage() {
  const params = useParams();
  const loanId = params.id as string;
  const loan = loans.find((l) => l.id === loanId);
  const [activeTab, setActiveTab] = useState("overview");

  if (!loan) {
    return (
      <AppShell title="Loan Not Found">
        <PageContainer>
          <div className="p-6">
            <p className="text-secondary-text">Loan not found.</p>
            <Link href="/loans">
              <Button variant="outline" className="mt-4">Back to Loans</Button>
            </Link>
          </div>
        </PageContainer>
      </AppShell>
    );
  }

  const loanRepayments = repayments.filter((r) => r.loanId === loan.id);

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "repayments", label: "Repayment History" },
    { id: "schedule", label: "Installment Schedule" },
    { id: "activity", label: "Activity History" },
  ];

  return (
    <AppShell title={loan.loanId} description="Loan details and repayment history.">
      <PageContainer>
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2">
            <Link href="/loans">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
            </Link>
          </div>

          <div className="bg-white rounded-lg border border-border p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-main-text">{loan.loanId}</h2>
                <p className="text-sm text-secondary-text">Member: {loan.memberName}</p>
              </div>
              <StatusBadge status={loan.status} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card>
              <p className="text-xs text-secondary-text">Principal Amount</p>
              <p className="text-lg font-semibold money-amount mt-1">{formatCurrency(loan.principalAmount)}</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Interest Rate</p>
              <p className="text-lg font-semibold mt-1">{loan.interestRate}%</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Total Payable</p>
              <p className="text-lg font-semibold money-amount mt-1">{formatCurrency(loan.totalPayable)}</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Paid Amount</p>
              <p className="text-lg font-semibold money-amount mt-1">{formatCurrency(loan.paidAmount)}</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Outstanding Principal</p>
              <p className="text-lg font-semibold money-amount mt-1">{formatCurrency(loan.outstandingPrincipal)}</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Outstanding Interest</p>
              <p className="text-lg font-semibold money-amount mt-1">{formatCurrency(loan.outstandingInterest)}</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Start Date</p>
              <p className="text-lg font-semibold mt-1">{formatDate(loan.startDate)}</p>
            </Card>
            <Card>
              <p className="text-xs text-secondary-text">Due Date</p>
              <p className="text-lg font-semibold mt-1">{formatDate(loan.dueDate)}</p>
            </Card>
          </div>

          <div className="border-b border-border">
            <div className="flex gap-1 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
                    activeTab === tab.id ? "border-primary text-primary" : "border-transparent text-secondary-text hover:text-main-text"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            {activeTab === "overview" && (
              <Card>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-secondary-text">Interest Type</span><span>{loan.interestType}</span></div>
                  <div className="flex justify-between"><span className="text-secondary-text">Duration</span><span>{loan.duration} {loan.durationUnit}</span></div>
                  <div className="flex justify-between"><span className="text-secondary-text">Repayment Frequency</span><span>{loan.repaymentFrequency}</span></div>
                  <div className="flex justify-between"><span className="text-secondary-text">Installment Amount</span><span className="money-amount">{formatCurrency(loan.installmentAmount)}</span></div>
                  <div className="flex justify-between"><span className="text-secondary-text">Next Installment</span><span className="money-amount">{formatCurrency(loan.installmentAmount)}</span></div>
                </div>
              </Card>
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
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loanRepayments.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-6 text-center text-secondary-text">No repayments found.</td></tr>
                    ) : (
                      loanRepayments.map((r) => (
                        <tr key={r.id} className="border-t border-border">
                          <td className="px-4 py-3">{r.repaymentId}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(r.totalPayment)}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(r.principalPaid)}</td>
                          <td className="px-4 py-3 money-amount">{formatCurrency(r.interestPaid)}</td>
                          <td className="px-4 py-3">{formatDate(r.paymentDate)}</td>
                          <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {activeTab === "schedule" && (
              <div className="bg-white rounded-lg border border-border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">#</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Due Date</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Amount</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Principal</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Interest</th>
                      <th className="px-4 py-3 text-left font-medium text-secondary-text">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: loan.duration }, (_, i) => (
                      <tr key={i} className="border-t border-border">
                        <td className="px-4 py-3">{i + 1}</td>
                        <td className="px-4 py-3">{formatDate(loan.startDate)}</td>
                        <td className="px-4 py-3 money-amount">{formatCurrency(loan.installmentAmount)}</td>
                        <td className="px-4 py-3 money-amount">{formatCurrency(Math.round(loan.installmentAmount * 0.7))}</td>
                        <td className="px-4 py-3 money-amount">{formatCurrency(Math.round(loan.installmentAmount * 0.3))}</td>
                        <td className="px-4 py-3"><StatusBadge status={i === 0 ? "completed" : "pending"} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-xs text-secondary-text p-3">
                  This is an illustrative schedule. Production schedules will be generated by the financial logic phase.
                </p>
              </div>
            )}
            {activeTab === "activity" && (
              <Card>
                <p className="text-sm text-secondary-text">Activity history will be tracked in the audit log system.</p>
              </Card>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="primary" size="sm">Record Repayment</Button>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}