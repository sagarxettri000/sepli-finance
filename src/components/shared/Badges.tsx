import { cn } from "@/lib/utils";
import { formatStatus } from "@/lib/format";

const statusColors: Record<string, string> = {
  active: "bg-success/10 text-success border-success/20",
  completed: "bg-success/10 text-success border-success/20",
  paid: "bg-success/10 text-success border-success/20",
  pending: "bg-warning/10 text-warning border-warning/20",
  overdue: "bg-danger/10 text-danger border-danger/20",
  defaulted: "bg-danger/10 text-danger border-danger/20",
  inactive: "bg-muted text-secondary-text border-border",
  suspended: "bg-danger/10 text-danger border-danger/20",
  cancelled: "bg-muted text-secondary-text border-border",
  failed: "bg-danger/10 text-danger border-danger/20",
  reversed: "bg-warning/10 text-warning border-warning/20",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border",
        statusColors[status] || "bg-muted text-secondary-text border-border"
      )}
    >
      {formatStatus(status)}
    </span>
  );
}

export function TransactionTypeBadge({ type }: { type: string }) {
  const typeColors: Record<string, string> = {
    deposit: "bg-success/10 text-success",
    withdrawal: "bg-warning/10 text-warning",
    loan_issued: "bg-info/10 text-info",
    loan_repayment: "bg-primary/10 text-primary",
    interest_received: "bg-success/10 text-success",
    expense: "bg-danger/10 text-danger",
    adjustment: "bg-muted text-secondary-text",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium",
        typeColors[type] || "bg-muted text-secondary-text"
      )}
    >
      {formatStatus(type)}
    </span>
  );
}