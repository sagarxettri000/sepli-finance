import type { Loan } from "@/types";
import { members } from "./members";

const interestTypes: Loan["interestType"][] = ["simple_flat", "reducing_balance", "custom"];
const durationUnits: Loan["durationUnit"][] = ["days", "weeks", "months"];
const repaymentFreqs: Loan["repaymentFrequency"][] = ["weekly", "monthly", "custom"];
const statuses: Loan["status"][] = ["active", "active", "completed", "overdue", "pending"];

export const loans: Loan[] = Array.from({ length: 8 }, (_, i) => {
  const member = members[Math.floor(Math.random() * members.length)];
  const principal = Math.round((10000 + Math.random() * 90000) / 1000) * 1000;
  const interestRate = Math.round((8 + Math.random() * 12) * 10) / 10;
  const duration = Math.floor(3 + Math.random() * 9);
  const durationUnit = durationUnits[Math.floor(Math.random() * durationUnits.length)];
  const startDate = new Date(2025, Math.floor(Math.random() * 6), Math.floor(Math.random() * 28) + 1);
  const dueDate = new Date(startDate);
  if (durationUnit === "months") dueDate.setMonth(dueDate.getMonth() + duration);
  else if (durationUnit === "weeks") dueDate.setDate(dueDate.getDate() + duration * 7);
  else dueDate.setDate(dueDate.getDate() + duration);
  const estimatedInterest = Math.round(principal * (interestRate / 100) * (duration / 12));
  const totalPayable = principal + estimatedInterest;
  const installmentAmount = Math.round(totalPayable / duration);
  const paidAmount = Math.round(totalPayable * (Math.random() * 0.7));
  const outstandingPrincipal = Math.max(0, principal - Math.round(paidAmount * 0.7));
  const outstandingInterest = Math.max(0, estimatedInterest - Math.round(paidAmount * 0.3));

  return {
    id: `loan-${i + 1}`,
    loanId: `LN-${String(i + 1).padStart(4, "0")}`,
    memberId: member.id,
    memberName: member.fullName,
    principalAmount: principal,
    interestRate,
    interestType: interestTypes[Math.floor(Math.random() * interestTypes.length)],
    interestFrequency: "monthly",
    duration,
    durationUnit,
    startDate: startDate.toISOString().split("T")[0],
    dueDate: dueDate.toISOString().split("T")[0],
    repaymentFrequency: repaymentFreqs[Math.floor(Math.random() * repaymentFreqs.length)],
    installmentAmount,
    totalPayable,
    estimatedInterest,
    paidAmount,
    outstandingPrincipal,
    outstandingInterest,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    remarks: Math.random() > 0.6 ? "Emergency loan" : undefined,
  };
});