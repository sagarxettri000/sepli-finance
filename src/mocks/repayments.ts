import type { Repayment } from "@/types";
import { loans } from "./loans";

const paymentMethods: Repayment["paymentMethod"][] = ["cash", "bank_transfer"];
const statuses: Repayment["status"][] = ["completed", "completed", "completed", "pending"];

export const repayments: Repayment[] = Array.from({ length: 20 }, (_, i) => {
  const loan = loans[Math.floor(Math.random() * loans.length)];
  const totalPayment = Math.round((1000 + Math.random() * 9900) / 100) * 100;
  const principalAllocation = Math.round(totalPayment * (Math.random() * 0.8));
  const interestAllocation = totalPayment - principalAllocation;
  const date = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
  return {
    id: `repayment-${i + 1}`,
    repaymentId: `REP-${String(i + 1).padStart(4, "0")}`,
    loanId: loan.id,
    memberId: loan.memberId,
    memberName: loan.memberName,
    totalPayment,
    principalPaid: principalAllocation,
    interestPaid: interestAllocation,
    paymentDate: date.toISOString().split("T")[0],
    paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
    referenceNumber: Math.random() > 0.5 ? `REF-REP-${1000 + i}` : undefined,
    remarks: Math.random() > 0.7 ? "Early repayment" : undefined,
    status: statuses[Math.floor(Math.random() * statuses.length)],
  };
});