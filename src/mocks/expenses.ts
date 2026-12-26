import type { Expense } from "@/types";

const expenseCategories: Expense["category"][] = ["administration", "office", "maintenance", "other"];
const expenseStatuses: Expense["status"][] = ["paid", "paid", "pending"];

export const expenses: Expense[] = Array.from({ length: 15 }, (_, i) => {
  const amount = Math.round((500 + Math.random() * 99500) / 100) * 100;
  const date = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
  return {
    id: `expense-${i + 1}`,
    expenseId: `EXP-${String(i + 1).padStart(4, "0")}`,
    category: expenseCategories[Math.floor(Math.random() * expenseCategories.length)],
    description: Math.random() > 0.5 ? "Office supplies" : Math.random() > 0.7 ? "Maintenance repair" : "Administration fees",
    amount,
    expenseDate: date.toISOString().split("T")[0],
    paymentMethod: (["cash", "bank_transfer", "other"] as const)[Math.floor(Math.random() * 3)],
    reference: Math.random() > 0.5 ? `REF-EXP-${1000 + i}` : undefined,
    remarks: Math.random() > 0.7 ? "Approved on meeting date" : undefined,
    status: expenseStatuses[Math.floor(Math.random() * expenseStatuses.length)],
  };
});