export const CURRENCY = "NPR";
export const CURRENCY_SYMBOL = "रु.";

export const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "Members", href: "/members", icon: "Users" },
  { label: "Deposits", href: "/deposits", icon: "ArrowDownToLine" },
  { label: "Withdrawals", href: "/withdrawals", icon: "ArrowUpFromLine" },
  { label: "Loans", href: "/loans", icon: "Banknote" },
  { label: "Loan Repayments", href: "/repayments", icon: "Receipt" },
  { label: "Transactions", href: "/transactions", icon: "ArrowLeftRight" },
  { label: "Expenses", href: "/expenses", icon: "Wallet" },
  { label: "Reports", href: "/reports", icon: "FileBarChart" },
  { label: "Audit Logs", href: "/audit-logs", icon: "ScrollText" },
  { label: "Settings", href: "/settings", icon: "Settings" },
] as const;

export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "other", label: "Other" },
] as const;

export const INTEREST_TYPES = [
  { value: "simple_flat", label: "Simple / Flat Interest" },
  { value: "reducing_balance", label: "Reducing Balance Interest" },
  { value: "custom", label: "Custom Configuration" },
] as const;

export const DURATION_UNITS = [
  { value: "days", label: "Days" },
  { value: "weeks", label: "Weeks" },
  { value: "months", label: "Months" },
] as const;

export const REPAYMENT_FREQUENCIES = [
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "custom", label: "Custom" },
] as const;

export const EXPENSE_CATEGORIES = [
  { value: "administration", label: "Administration" },
  { value: "office", label: "Office" },
  { value: "maintenance", label: "Maintenance" },
  { value: "other", label: "Other" },
] as const;

export const MEMBER_STATUSES = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "suspended", label: "Suspended" },
] as const;

export const LOAN_STATUSES = [
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "overdue", label: "Overdue" },
  { value: "pending", label: "Pending" },
  { value: "defaulted", label: "Defaulted" },
] as const;