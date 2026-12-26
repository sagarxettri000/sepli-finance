import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";

export function MoneyAmount({
  amount,
  className,
  size = "base",
}: {
  amount: number;
  className?: string;
  size?: "sm" | "base" | "lg" | "xl";
}) {
  const sizeClasses = {
    sm: "text-xs",
    base: "text-sm",
    lg: "text-base",
    xl: "text-lg",
  };
  const negative = amount < 0;
  return (
    <span
      className={cn(
        "money-amount",
        sizeClasses[size],
        negative ? "text-danger" : "text-main-text",
        className
      )}
    >
      {formatCurrency(amount)}
    </span>
  );
}