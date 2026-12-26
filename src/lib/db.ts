// Database abstraction layer for SEPLI FINANCE
// Uses mock data for all operations

import { members } from "@/mocks/members";
import { deposits } from "@/mocks/deposits";
import { withdrawals } from "@/mocks/withdrawals";
import { loans } from "@/mocks/loans";
import { repayments } from "@/mocks/repayments";
import { expenses } from "@/mocks/expenses";
import { transactions } from "@/mocks/transactions";

export interface DBMember {
  id: string;
  memberId: string;
  fullName: string;
  phone: string;
  photo?: string;
  status: string;
  dateJoined: string;
  totalSavings: number;
  totalDeposits: number;
  totalWithdrawals: number;
  activeLoan: number;
  outstandingLoan: number;
  totalRepayments: number;
}

export interface DBDeposit {
  id: string;
  transactionId: string;
  memberId: string;
  memberName: string;
  amount: number;
  depositDate: string;
  paymentMethod: string;
  referenceNumber?: string;
  remarks?: string;
  status: string;
}

export interface DBWithdrawal {
  id: string;
  transactionId: string;
  memberId: string;
  memberName: string;
  amount: number;
  withdrawalDate: string;
  paymentMethod: string;
  reason?: string;
  remarks?: string;
  status: string;
}

export interface DBLoan {
  id: string;
  loanId: string;
  memberId: string;
  memberName: string;
  principalAmount: number;
  interestRate: number;
  duration: number;
  durationUnit: string;
  status: string;
  disbursedDate: string;
}

export interface DBRepayment {
  id: string;
  repaymentId: string;
  memberId: string;
  memberName: string;
  amount: number;
  principalAmount: number;
  interestAmount: number;
  remainingPrincipal: number;
  paymentDate: string;
  status: string;
}

export interface DBTransaction {
  id: string;
  transactionId: string;
  memberId: string;
  memberName: string;
  type: string;
  amount: number;
  date: string;
  status: string;
}

export interface DBExpense {
  id: string;
  expenseId: string;
  category: string;
  amount: number;
  description: string;
  date: string;
  status: string;
}

// Get members - always from mock data
export async function getMembers(): Promise<DBMember[]> {
  return members.map((m) => ({
    id: m.id,
    memberId: m.memberId,
    fullName: m.fullName,
    phone: m.phone,
    photo: m.photo,
    status: m.status,
    dateJoined: m.dateJoined,
    totalSavings: m.totalSavings,
    totalDeposits: m.totalDeposits,
    totalWithdrawals: m.totalWithdrawals,
    activeLoan: m.activeLoan,
    outstandingLoan: m.outstandingLoan,
    totalRepayments: m.totalRepayments,
  }));
}

// Get deposits - always from mock data
export async function getDeposits(): Promise<DBDeposit[]> {
  return deposits.map((d) => ({
    id: d.id,
    transactionId: d.transactionId,
    memberId: d.memberId,
    memberName: d.memberName,
    amount: d.amount,
    depositDate: d.depositDate,
    paymentMethod: d.paymentMethod,
    referenceNumber: d.referenceNumber,
    remarks: d.remarks,
    status: d.status,
  }));
}

// Get withdrawals - always from mock data
export async function getWithdrawals(): Promise<DBWithdrawal[]> {
  return withdrawals.map((w) => ({
    id: w.id,
    transactionId: w.transactionId,
    memberId: w.memberId,
    memberName: w.memberName,
    amount: w.amount,
    withdrawalDate: w.withdrawalDate,
    paymentMethod: w.paymentMethod,
    reason: w.reason,
    remarks: w.remarks,
    status: w.status,
  }));
}

// Get loans - always from mock data
export async function getLoans(): Promise<DBLoan[]> {
  return loans.map((l) => ({
    id: l.id,
    loanId: l.loanId,
    memberId: l.memberId,
    memberName: l.memberName,
    principalAmount: l.principalAmount,
    interestRate: l.interestRate,
    duration: l.duration,
    durationUnit: l.durationUnit,
    status: l.status,
    disbursedDate: l.startDate,
  }));
}

// Get repayments - always from mock data
export async function getRepayments(): Promise<DBRepayment[]> {
  return repayments.map((r) => ({
    id: r.id,
    repaymentId: r.repaymentId,
    memberId: r.memberId,
    memberName: r.memberName,
    amount: r.totalPayment,
    principalAmount: r.principalPaid,
    interestAmount: r.interestPaid,
    remainingPrincipal: r.totalPayment - r.principalPaid,
    paymentDate: r.paymentDate,
    status: r.status,
  }));
}

// Get transactions - always from mock data
export async function getTransactions(): Promise<DBTransaction[]> {
  return transactions.map((t) => ({
    id: t.id,
    transactionId: t.transactionId,
    memberId: t.memberId || '',
    memberName: t.memberName || '',
    type: t.type,
    amount: t.credit || t.debit || 0,
    date: t.date,
    status: t.status,
  }));
}

// Get expenses - always from mock data
export async function getExpenses(): Promise<DBExpense[]> {
  return expenses.map((e) => ({
    id: e.id,
    expenseId: e.expenseId,
    category: e.category,
    amount: e.amount,
    description: e.description,
    date: e.expenseDate,
    status: e.status,
  }));
}

// Get dashboard metrics - always from mock data
export async function getDashboardMetrics() {
  const members = await getMembers();
  const deposits = await getDeposits();
  const withdrawals = await getWithdrawals();
  const loans = await getLoans();
  const repayments = await getRepayments();

  const totalMembers = members.length;
  const totalDepositsAmount = deposits.reduce((sum, d) => sum + d.amount, 0);
  const totalWithdrawalsAmount = withdrawals.reduce((sum, w) => sum + w.amount, 0);
  const totalLoans = loans.length;
  const totalRepaid = repayments.reduce((sum, r) => sum + r.amount, 0);

  return {
    totalMembers,
    totalDeposits: totalDepositsAmount,
    totalWithdrawals: totalWithdrawalsAmount,
    totalLoans,
    totalRepaid,
    activeMembers: members.filter((m) => m.status === "active").length,
  };
}
