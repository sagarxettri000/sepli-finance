"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { StatusBadge } from "@/components/shared/Badges";
import { DataTable } from "@/components/ui/DataTable";
import { useFinance } from "@/lib/FinanceContext";
import type { Expense } from "@/types";
import { EXPENSE_CATEGORIES } from "@/constants";

export default function ExpensesPage() {
  const finance = useFinance();
  const expenses = finance.expenses;
  const [dialogOpen, setDialogOpen] = useState(false);

  const [category, setCategory] = useState("administration");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState(() => (typeof window !== "undefined" ? new Date().toISOString().split("T")[0] : ""));
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [description, setDescription] = useState("");
  const [remarks, setRemarks] = useState("");
  const [amountError, setAmountError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  // Monthly expenses = sum of expenses whose date falls in the current month,
  // so the KPI label matches the value shown.
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthlyExpenses = expenses
    .filter((e) => (e.expenseDate || "").slice(0, 7) === currentMonthKey)
    .reduce((s, e) => s + (Number(e.amount) || 0), 0);

  const handleSave = () => {
    let valid = true;
    if (!category) {
      setCategoryError("Please select a category.");
      valid = false;
    } else {
      setCategoryError("");
    }
    const amt = Number(amount);
    if (!amount || isNaN(amt) || amt <= 0) {
      setAmountError("Enter a valid positive amount.");
      valid = false;
    } else {
      setAmountError("");
    }
    if (!valid) return;

    const newExpense: Expense = {
      id: `expense-${expenses.length + 1}`,
      expenseId: `EXP-${String(expenses.length + 1).padStart(4, "0")}`,
      category: category as any,
      description,
      amount: amt,
      expenseDate,
      paymentMethod: paymentMethod as any,
      remarks: remarks || undefined,
      status: "paid",
    };
    finance.addExpense(newExpense);
    setDialogOpen(false);
    setCategory("");
    setAmount("");
    setDescription("");
    setRemarks("");
  };

  const columns = [
    { header: "Expense ID", accessorKey: "expenseId" },
    { header: "Category", accessorKey: "category", cell: ({ row }: any) => <StatusBadge status={row.original.category} /> },
    { header: "Description", accessorKey: "description", cell: ({ row }: any) => row.original.description || "—" },
    { header: "Amount", accessorKey: "amount", cell: ({ row }: any) => <span className="money-amount">{formatCurrency(row.original.amount)}</span> },
    { header: "Expense Date", accessorKey: "expenseDate", cell: ({ row }: any) => formatDate(row.original.expenseDate) },
    { header: "Payment Method", accessorKey: "paymentMethod" },
    { header: "Status", accessorKey: "status", cell: ({ row }: any) => <StatusBadge status={row.original.status} /> },
  ];

  return (
    <AppShell title="Expenses" description="Manage group expenses.">
      <PageContainer>
        <div className="p-6 space-y-4">
          <PageHeader title="Expenses" description="Manage group expenses.">
            <Button variant="primary" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" /> Add Expense
            </Button>
          </PageHeader>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Total Expenses</p>
              <p className="text-lg font-semibold money-amount">{formatCurrency(expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0))}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">Monthly Expenses</p>
              <p className="text-lg font-semibold money-amount">{formatCurrency(monthlyExpenses)}</p>
            </div>
            <div className="bg-white rounded-lg border border-border p-3">
              <p className="text-xs text-secondary-text">All-Time Total</p>
              <p className="text-lg font-semibold money-amount">{formatCurrency(finance.totalExpenses)}</p>
            </div>
          </div>

          <DataTable columns={columns} data={expenses} pageSize={10} searchPlaceholder="Search expenses..." />

          {/* Add Expense Dialog */}
          <Dialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            title="Add Expense"
            description="Record a new group expense."
            footer={
              <>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button variant="primary" onClick={handleSave}>Save Expense</Button>
              </>
            }
          >
            <div className="space-y-4">
              <Select
                label="Expense Category *"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={EXPENSE_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))}
                error={categoryError}
              />

              <Input
                label="Amount *"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                error={amountError}
              />

              <Input
                label="Expense Date *"
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
              />

              <Select
                label="Payment Method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                options={[
                  { value: "cash", label: "Cash" },
                  { value: "bank_transfer", label: "Bank Transfer" },
                  { value: "other", label: "Other" },
                ]}
              />

              <Input
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Expense description"
              />

              <div>
                <label className="block text-sm font-medium text-main-text mb-1.5">Remarks (optional)</label>
                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={2}
                />
              </div>
            </div>
          </Dialog>
        </div>
      </PageContainer>
    </AppShell>
  );
}