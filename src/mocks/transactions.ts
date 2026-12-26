import type { Transaction } from "@/types";
import { members } from "./members";
import { deposits } from "./deposits";
import { withdrawals } from "./withdrawals";
import { loans } from "./loans";
import { repayments } from "./repayments";
import { expenses } from "./expenses";

export const transactions: Transaction[] = [];

// Build transactions from deposits
deposits.forEach((d, i) => {
  transactions.push({
    id: `txn-d-${i}`,
    transactionId: d.transactionId,
    date: d.depositDate,
    memberId: d.memberId,
    memberName: d.memberName,
    type: "deposit",
    description: `Deposit by ${d.memberName}`,
    credit: d.amount,
    debit: 0,
    runningBalance: 0,
    status: d.status,
    referenceId: d.id,
  });
});

// Build transactions from withdrawals
withdrawals.forEach((w, i) => {
  transactions.push({
    id: `txn-w-${i}`,
    transactionId: w.transactionId,
    date: w.withdrawalDate,
    memberId: w.memberId,
    memberName: w.memberName,
    type: "withdrawal",
    description: `Withdrawal by ${w.memberName}`,
    credit: 0,
    debit: w.amount,
    runningBalance: 0,
    status: w.status,
    referenceId: w.id,
  });
});

// Build transactions from loans
loans.forEach((l, i) => {
  transactions.push({
    id: `txn-l-${i}`,
    transactionId: `TXN-LN-${String(i + 1).padStart(4, "0")}`,
    date: l.startDate,
    memberId: l.memberId,
    memberName: l.memberName,
    type: "loan_issued",
    description: `Loan issued to ${l.memberName}`,
    credit: 0,
    debit: l.principalAmount,
    runningBalance: 0,
    status: "completed",
    referenceId: l.id,
  });
});

// Build transactions from repayments
repayments.forEach((r, i) => {
  transactions.push({
    id: `txn-r-${i}`,
    transactionId: `TXN-REP-${String(i + 1).padStart(4, "0")}`,
    date: r.paymentDate,
    memberId: r.memberId,
    memberName: r.memberName,
    type: "loan_repayment",
    description: `Loan repayment by ${r.memberName}`,
    credit: r.totalPayment,
    debit: 0,
    runningBalance: 0,
    status: r.status,
    referenceId: r.id,
  });
});

// Build transactions from expenses
expenses.forEach((e, i) => {
  transactions.push({
    id: `txn-e-${i}`,
    transactionId: `TXN-EXP-${String(i + 1).padStart(4, "0")}`,
    date: e.expenseDate,
    type: "expense",
    description: `Expense: ${e.description}`,
    credit: 0,
    debit: e.amount,
    runningBalance: 0,
    status: "completed",
    referenceId: e.id,
  });
});

// Sort by date
transactions.sort((a, b) => a.date.localeCompare(b.date));

// Calculate running balance
let balance = 0;
transactions.forEach((t) => {
  balance += t.credit - t.debit;
  t.runningBalance = balance;
});