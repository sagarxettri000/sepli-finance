import type { Withdrawal } from "@/types";
import { members } from "./members";

const paymentMethods: Withdrawal["paymentMethod"][] = ["cash", "bank_transfer", "other"];
const statuses: Withdrawal["status"][] = ["completed", "completed", "pending"];

export const withdrawals: Withdrawal[] = Array.from({ length: 10 }, (_, i) => {
  const member = members[Math.floor(Math.random() * members.length)];
  const amount = Math.round((500 + Math.random() * 19500) / 100) * 100;
  const date = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
  return {
    id: `withdrawal-${i + 1}`,
    transactionId: `TXN-W${String(i + 1).padStart(4, "0")}`,
    memberId: member.id,
    memberName: member.fullName,
    amount,
    withdrawalDate: date.toISOString().split("T")[0],
    paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
    reason: Math.random() > 0.5 ? "Personal need" : undefined,
    remarks: Math.random() > 0.7 ? "Approved by admin" : undefined,
    status: statuses[Math.floor(Math.random() * statuses.length)],
  };
});