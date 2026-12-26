import type { Deposit } from "@/types";
import { members } from "./members";

const paymentMethods: Deposit["paymentMethod"][] = ["cash", "bank_transfer", "other"];
const statuses: Deposit["status"][] = ["completed", "completed", "completed", "pending"];

export const deposits: Deposit[] = Array.from({ length: 30 }, (_, i) => {
  const member = members[Math.floor(Math.random() * members.length)];
  const amount = Math.round((1000 + Math.random() * 49000) / 100) * 100;
  const date = new Date(2025, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
  return {
    id: `deposit-${i + 1}`,
    transactionId: `TXN-D${String(i + 1).padStart(4, "0")}`,
    memberId: member.id,
    memberName: member.fullName,
    amount,
    depositDate: date.toISOString().split("T")[0],
    paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
    referenceNumber: Math.random() > 0.5 ? `REF-${1000 + i}` : undefined,
    remarks: Math.random() > 0.7 ? "Monthly savings deposit" : undefined,
    status: statuses[Math.floor(Math.random() * statuses.length)],
  };
});