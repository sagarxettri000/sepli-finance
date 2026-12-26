import { CURRENCY_SYMBOL } from "@/constants";

export function formatNPR(amount: number | null | undefined): string {
  const safe = Number(amount) || 0;
  const abs = Math.abs(safe);
  const formatted = abs.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const prefix = safe < 0 ? "-" : "";
  return `${prefix}${CURRENCY_SYMBOL} ${formatted}`;
}

export function formatCurrency(amount: number | null | undefined): string {
  return formatNPR(amount);
}

export function formatNumber(amount: number): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return "0";
  }
  return amount.toLocaleString("en-IN");
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatPhone(phone: string): string {
  return phone.replace(/(\d{3})(\d{4})(\d{4})/, "$1-$2-$3");
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

export function formatTransactionType(type: string): string {
  const map: Record<string, string> = {
    deposit: "Deposit",
    withdrawal: "Withdrawal",
    loan_issued: "Loan Issued",
    loan_repayment: "Loan Repayment",
    interest_received: "Interest Received",
    expense: "Expense",
    adjustment: "Adjustment",
  };
  return map[type] || type;
}

export function formatStatus(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, " ");
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}