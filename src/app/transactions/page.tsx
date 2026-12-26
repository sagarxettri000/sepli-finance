"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, formatTransactionType } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/shared/Badges";
import { TransactionTypeBadge } from "@/components/shared/Badges";
import { DataTable } from "@/components/ui/DataTable";
import { transactions as initialTransactions } from "@/mocks/transactions";
import type { Transaction } from "@/types";

export default function TransactionsPage() {
  const [typeFilter, setTypeFilter] = useState("all");

  const filtered =
    typeFilter === "all"
      ? initialTransactions
      : initialTransactions.filter((t) => t.type === typeFilter);

  const columns = [
    { header: "Transaction ID", accessorKey: "transactionId" },
    {
      header: "Date",
      accessorKey: "date",
      cell: ({ row }: any) => formatDate(row.original.date),
    },
    { header: "Member", accessorKey: "memberName", cell: ({ row }: any) => row.original.memberName || "—" },
    {
      header: "Type",
      accessorKey: "type",
      cell: ({ row }: any) => <TransactionTypeBadge type={row.original.type} />,
    },
    { header: "Description", accessorKey: "description" },
    {
      header: "Credit",
      accessorKey: "credit",
      cell: ({ row }: any) => (
        <span className="money-amount text-success">{row.original.credit > 0 ? formatCurrency(row.original.credit) : "—"}</span>
      ),
    },
    {
      header: "Debit",
      accessorKey: "debit",
      cell: ({ row }: any) => (
        <span className="money-amount text-danger">{row.original.debit > 0 ? formatCurrency(row.original.debit) : "—"}</span>
      ),
    },
    {
      header: "Running Balance",
      accessorKey: "runningBalance",
      cell: ({ row }: any) => <span className="money-amount">{formatCurrency(row.original.runningBalance)}</span>,
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: any) => <StatusBadge status={row.original.status} />,
    },
  ];

  return (
    <AppShell title="Transactions" description="Central financial activity history.">
      <PageContainer>
        <div className="p-6 space-y-4">
          <PageHeader title="Transactions" description="Central financial activity history." />

          <div className="flex flex-wrap gap-2">
            {["all", "deposit", "withdrawal", "loan_issued", "loan_repayment", "interest_received", "expense", "adjustment"].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={cn(
                  "px-3 py-1.5 text-xs rounded-md border transition-colors",
                  typeFilter === t ? "bg-primary text-white border-primary" : "border-border text-secondary-text hover:bg-border"
                )}
              >
                {t === "all" ? "All" : formatTransactionType(t)}
              </button>
            ))}
          </div>

          <DataTable
            columns={columns}
            data={filtered}
            pageSize={15}
            searchPlaceholder="Search transactions..."
            emptyMessage="No transactions found."
          />
        </div>
      </PageContainer>
    </AppShell>
  );
}