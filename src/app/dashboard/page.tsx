"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatNumber } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { LoginForm } from "@/components/auth/LoginForm";
import { useAuth } from "@/hooks/use-auth";
import { members } from "@/mocks/members";
import { deposits } from "@/mocks/deposits";
import { withdrawals } from "@/mocks/withdrawals";
import { loans } from "@/mocks/loans";
import { transactions } from "@/mocks/transactions";
import { expenses } from "@/mocks/expenses";

interface DashboardMetrics {
  totalMembers: number;
  totalDeposits: number;
  totalWithdrawals: number;
  availableBalance: number;
  outstandingLoans: number;
  activeLoans: number;
  totalExpenses: number;
}

export default function DashboardPage() {
  const { user, isAuthenticated, loading, login, logout } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetch("/api/dashboard")
        .then((res) => res.json())
        .then((data) => {
          setMetrics(data);
          setLoadingData(false);
        })
        .catch(() => {
          // Fallback to mock data
          setMetrics({
            totalMembers: members.length,
            totalDeposits: deposits.reduce((s, d) => s + d.amount, 0),
            totalWithdrawals: withdrawals.reduce((s, w) => s + w.amount, 0),
            availableBalance:
              deposits.reduce((s, d) => s + d.amount, 0) -
              withdrawals.reduce((s, w) => s + w.amount, 0) -
              expenses.reduce((s, e) => s + e.amount, 0),
            outstandingLoans: loans.reduce(
              (s, l) => s + (l.outstandingPrincipal || 0) + (l.outstandingInterest || 0),
              0
            ),
            activeLoans: loans.filter((l) => l.status === "active").length,
            totalExpenses: expenses.reduce((s, e) => s + e.amount, 0),
          });
          setLoadingData(false);
        });
    }
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg text-main-text">
        <p>Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-app-bg">
        <LoginForm onLogin={login} onLogout={logout} />
      </div>
    );
  }

  if (loadingData || !metrics) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg text-main-text">
        <p>Loading dashboard data...</p>
      </div>
    );
  }

  const handleRefresh = () => {};

  const recentTransactions = transactions
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  return (
    <AppShell title="Dashboard" description="Overview of your group's financial activities.">
      <PageContainer>
        <div className="p-6 space-y-4">
          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-secondary-text">
                {new Date().toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Total Members</p>
              <p className="text-lg font-semibold">{metrics.totalMembers}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Total Deposits</p>
              <p className="text-lg font-semibold money-amount">{formatCurrency(metrics.totalDeposits)}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Total Withdrawals</p>
              <p className="text-lg font-semibold money-amount">{formatCurrency(metrics.totalWithdrawals)}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Available Cash Balance</p>
              <p className="text-lg font-semibold money-amount">{formatCurrency(metrics.availableBalance)}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Outstanding Loans</p>
              <p className="text-lg font-semibold money-amount">{formatCurrency(metrics.outstandingLoans)}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Active Loans</p>
              <p className="text-lg font-semibold">{metrics.activeLoans}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Interest Collected</p>
              <p className="text-lg font-semibold money-amount">{formatCurrency(0)}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Total Expenses</p>
              <p className="text-lg font-semibold money-amount">{formatCurrency(metrics.totalExpenses)}</p>
            </div>
          </div>

          {/* Quick actions */}
          <div className="mt-4">
            <h3 className="text-sm font-medium text-secondary-text mb-2">Quick Actions</h3>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" onClick={() => (window.location.href = "/members")}>
                Add Member
              </Button>
              <Button variant="outline" size="sm" onClick={() => (window.location.href = "/deposits")}>
                Record Deposit
              </Button>
              <Button variant="outline" size="sm" onClick={() => (window.location.href = "/withdrawals")}>
                Record Withdrawal
              </Button>
              <Button variant="outline" size="sm" onClick={() => (window.location.href = "/loans")}>
                Create Loan
              </Button>
            </div>
          </div>

          {/* Financial overview chart */}
          <div className="mt-6 bg-white rounded-lg border border-border p-4">
            <h3 className="text-sm font-medium text-secondary-text mb-3">Financial Overview</h3>
            <p className="text-xs text-secondary-text">
              Chart showing deposits, withdrawals and expenses over time.
            </p>
          </div>

          {/* Recent transactions */}
          <div className="mt-6">
            <h3 className="text-sm font-medium text-secondary-text mb-3">Recent Transactions</h3>
            <div className="space-y-2">
              {recentTransactions.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center text-xs font-medium">
                      {t.memberName ? t.memberName.charAt(0) : "T"}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-main-text">{t.description}</p>
                      <p className="text-xs text-secondary-text">
                        {t.transactionId} · {t.date}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={cn("text-sm font-medium money-amount", t.credit > 0 ? "text-success" : "text-danger")}>
                      {t.credit > 0 ? `+${formatCurrency(t.credit)}` : `-${formatCurrency(t.debit)}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}