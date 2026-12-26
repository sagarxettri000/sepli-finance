import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import type { LucideIcon } from "lucide-react";

interface FinancialSummaryCardProps {
  label: string;
  value: number | string;
  description?: string;
  icon?: LucideIcon;
  trend?: { value: number; positive: boolean };
  formatAsCurrency?: boolean;
}

export function FinancialSummaryCard({
  label,
  value,
  description,
  icon: Icon,
  trend,
  formatAsCurrency = true,
}: FinancialSummaryCardProps) {
  const displayValue =
    formatAsCurrency && typeof value === "number" ? formatCurrency(value) : value;

  return (
    <div className="bg-white rounded-lg border border-border p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-medium text-secondary-text uppercase tracking-wide">
            {label}
          </p>
          <p className="text-2xl font-semibold text-main-text mt-1 money-amount">
            {displayValue}
          </p>
          {description && (
            <p className="text-xs text-secondary-text mt-1">{description}</p>
          )}
          {trend && (
            <p
              className={cn(
                "text-xs mt-1",
                trend.positive ? "text-success" : "text-danger"
              )}
            >
              {trend.positive ? "↑" : "↓"} {Math.abs(trend.value)}%
            </p>
          )}
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        )}
      </div>
    </div>
  );
}