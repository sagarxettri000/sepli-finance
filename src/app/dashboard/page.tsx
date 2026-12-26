"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatCurrency, getInitials } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { members } from "@/mocks/members";
import { deposits } from "@/mocks/deposits";
import { withdrawals } from "@/mocks/withdrawals";
import { loans } from "@/mocks/loans";
import { transactions } from "@/mocks/transactions";
import { expenses } from "@/mocks/expenses";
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

interface DashboardMetrics {
  totalMembers: number;
  totalDeposits: number;
  totalWithdrawals: number;
  availableBalance: number;
  outstandingLoans: number;
  activeLoans: number;
  totalExpenses: number;
}

type Timeframe = "last6" | "thisYear" | "allTime";

interface MonthlyData {
  month: string;
  deposits: number;
  withdrawals: number;
  expenses: number;
}

const kpiVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, delay: i * 0.03 },
  }),
};

function aggregateMonthlyData(timeframe: Timeframe): MonthlyData[] {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  // Determine date range
  let startDate: Date;
  const endDate: Date = new Date(currentYear, currentMonth + 1, 0);

  if (timeframe === "last6") {
    startDate = new Date(currentYear, currentMonth - 5, 1);
  } else if (timeframe === "thisYear") {
    startDate = new Date(currentYear, 0, 1);
  } else {
    // All time - find earliest date
    const allDates = [
      ...deposits.map((d) => d.depositDate),
      ...withdrawals.map((w) => w.withdrawalDate),
      ...expenses.map((e) => e.expenseDate),
    ];
    if (allDates.length === 0) return [];
    const earliest = allDates.sort()[0];
    startDate = new Date(earliest);
  }

  // Build month buckets
  const months: { key: string; label: string }[] = [];
  const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const endCursor = new Date(endDate.getFullYear(), endDate.getMonth(), 1);

  while (cursor <= endCursor) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
    const label = cursor.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
    months.push({ key, label });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  // Aggregate
  const dataMap = new Map<string, { deposits: number; withdrawals: number; expenses: number }>();
  months.forEach((m) => {
    dataMap.set(m.key, { deposits: 0, withdrawals: 0, expenses: 0 });
  });

  deposits.forEach((d) => {
    const key = d.depositDate.slice(0, 7);
    if (dataMap.has(key)) {
      dataMap.get(key)!.deposits += d.amount;
    }
  });

  withdrawals.forEach((w) => {
    const key = w.withdrawalDate.slice(0, 7);
    if (dataMap.has(key)) {
      dataMap.get(key)!.withdrawals += w.amount;
    }
  });

  expenses.forEach((e) => {
    const key = e.expenseDate.slice(0, 7);
    if (dataMap.has(key)) {
      dataMap.get(key)!.expenses += e.amount;
    }
  });

  return months.map((m) => ({
    month: m.label,
    deposits: dataMap.get(m.key)?.deposits || 0,
    withdrawals: dataMap.get(m.key)?.withdrawals || 0,
    expenses: dataMap.get(m.key)?.expenses || 0,
  }));
}

function formatYAxisTick(value: number): string {
  if (value >= 100000) {
    return `रु. ${(value / 100000).toFixed(1)}L`;
  }
  if (value >= 1000) {
    return `रु. ${(value / 1000).toFixed(0)}k`;
  }
  return `रु. ${value}`;
}

export default function DashboardPage() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [timeframe, setTimeframe] = useState<Timeframe>("last6");

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((data) => {
        setMetrics(data);
        setLoadingData(false);
      })
      .catch(() => {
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
  }, []);

  const chartData = useMemo(() => aggregateMonthlyData(timeframe), [timeframe]);

  const hasChartData = chartData.some(
    (d) => d.deposits > 0 || d.withdrawals > 0 || d.expenses > 0
  );

  if (loadingData || !metrics) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] text-[#111827]">
        <p>Loading dashboard data...</p>
      </div>
    );
  }

  const recentTransactions = transactions
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  const kpiCards = [
    { label: "Total Members", value: metrics.totalMembers, isCurrency: false, isNegative: false },
    { label: "Total Deposits", value: metrics.totalDeposits, isCurrency: true, isNegative: false },
    { label: "Total Withdrawals", value: metrics.totalWithdrawals, isCurrency: true, isNegative: false },
    { label: "Available Cash Balance", value: metrics.availableBalance, isCurrency: true, isNegative: metrics.availableBalance < 0 },
    { label: "Outstanding Loans", value: metrics.outstandingLoans, isCurrency: true, isNegative: false },
    { label: "Active Loans", value: metrics.activeLoans, isCurrency: false, isNegative: false },
    { label: "Interest Collected", value: 0, isCurrency: true, isNegative: false },
    { label: "Total Expenses", value: metrics.totalExpenses, isCurrency: true, isNegative: false },
  ];

  return (
    <AppShell title="Dashboard" description="Overview of your group's financial activities.">
      <PageContainer>
        <div className="p-6 space-y-6 bg-[#FAFAFA]">
          {/* Top bar date is in header; page content starts here */}

          {/* 8-Card KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpiCards.map((card, i) => (
              <motion.div
                key={card.label}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={kpiVariants}
                className="bg-white rounded-lg border border-[#E4E4E7] p-5 hover:border-[#D4D4D8] transition-colors duration-150 shadow-none"
              >
                <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                  {card.label}
                </p>
                <p
                  className={cn(
                    "text-2xl font-bold tabular-nums",
                    card.isNegative ? "text-[#DC2626]" : "text-[#111827]"
                  )}
                >
                  {card.isCurrency ? formatCurrency(card.value) : card.value}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Quick Actions Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h3 className="text-sm font-medium text-[#111827]">Quick Actions</h3>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="sm"
                className="bg-[#18181B] text-white rounded-lg active:scale-[0.98] transition-transform duration-150"
                onClick={() => router.push("/members")}
              >
                + Add Member
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="bg-white border-[#E4E4E7] text-[#111827] rounded-lg hover:bg-[#F4F4F5] active:scale-[0.98] transition-all duration-150"
                onClick={() => router.push("/deposits")}
              >
                Record Deposit
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="bg-white border-[#E4E4E7] text-[#111827] rounded-lg hover:bg-[#F4F4F5] active:scale-[0.98] transition-all duration-150"
                onClick={() => router.push("/withdrawals")}
              >
                Record Withdrawal
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="bg-white border-[#E4E4E7] text-[#111827] rounded-lg hover:bg-[#F4F4F5] active:scale-[0.98] transition-all duration-150"
                onClick={() => router.push("/loans")}
              >
                Create Loan
              </Button>
            </div>
          </div>

          {/* Financial Overview Chart */}
          <div className="bg-white rounded-lg border border-[#E4E4E7] p-5 shadow-none hover:border-[#D4D4D8] transition-colors duration-150">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <h3 className="text-sm font-medium text-[#111827]">Financial Overview</h3>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value as Timeframe)}
                className="text-sm rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#18181B] transition-colors duration-150 hover:border-[#D4D4D8]"
              >
                <option value="last6">Last 6 Months</option>
                <option value="thisYear">This Year</option>
                <option value="allTime">All Time</option>
              </select>
            </div>

            {hasChartData ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: "#6B7280" }}
                      axisLine={{ stroke: "#E4E4E7" }}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={formatYAxisTick}
                      tick={{ fontSize: 11, fill: "#6B7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#18181B",
                        border: "none",
                        borderRadius: "8px",
                        color: "#FFFFFF",
                        fontSize: "12px",
                      }}
                      formatter={(value: any, name: any) => [
                        formatCurrency(Number(value)),
                        String(name).charAt(0).toUpperCase() + String(name).slice(1),
                      ]}
                      cursor={{ fill: "rgba(0,0,0,0.05)" }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                      iconType="square"
                      iconSize={8}
                    />
                    <Bar dataKey="deposits" fill="#4F6D9A" radius={[4, 4, 0, 0]} name="Deposits" />
                    <Bar dataKey="withdrawals" fill="#10B981" radius={[4, 4, 0, 0]} name="Withdrawals" />
                    <Bar dataKey="expenses" fill="#F59E0B" radius={[4, 4, 0, 0]} name="Expenses" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-72 flex items-center justify-center text-[#6B7280] text-sm">
                No data for selected range
              </div>
            )}
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-lg border border-[#E4E4E7] shadow-none hover:border-[#D4D4D8] transition-colors duration-150">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E4E7]">
              <h3 className="text-sm font-medium text-[#111827]">Recent Transactions</h3>
              <a
                href="/transactions"
                className="text-xs text-[#6B7280] hover:text-[#111827] transition-colors duration-150"
              >
                View all
              </a>
            </div>
            <div className="divide-y divide-[#F4F4F5]">
              {recentTransactions.length === 0 ? (
                <div className="px-5 py-8 text-center text-[#6B7280] text-sm">
                  No transactions found
                </div>
              ) : (
                recentTransactions.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between px-5 py-3 hover:bg-[#FAFAFA] transition-colors duration-150"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#F4F4F5] flex items-center justify-center text-xs font-medium text-[#6B7280]">
                        {getInitials(t.memberName || "TX")}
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
                          t.credit > 0 ? "text-[#059669]" : "text-[#DC2626]"
                        )}
                      >
                        {t.credit > 0
                          ? `+${formatCurrency(t.credit)}`
                          : `-${formatCurrency(t.debit)}`}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </PageContainer>
    </AppShell>
  );
}