// Database abstraction layer for SEPLI FINANCE
// Phase 05: Connected to Supabase when configured, falls back to mock data

import { members } from "@/mocks/members";
import { deposits } from "@/mocks/deposits";
import { withdrawals } from "@/mocks/withdrawals";
import { loans } from "@/mocks/loans";
import { repayments } from "@/mocks/repayments";
import { expenses } from "@/mocks/expenses";
import { transactions } from "@/mocks/transactions";
import { isSupabaseConfigured, querySupabase } from "@/lib/supabase";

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
  interestType: string;
  duration: number;
  durationUnit: string;
  startDate: string;
  dueDate: string;
  repaymentFrequency: string;
  installmentAmount: number;
  totalPayable: number;
  estimatedInterest: number;
  paidAmount: number;
  outstandingPrincipal: number;
  outstandingInterest: number;
  status: string;
  remarks?: string;
}

export interface DBRepayment {
  id: string;
  repaymentId: string;
  loanId: string;
  memberId: string;
  memberName: string;
  totalPayment: number;
  principalPaid: number;
  interestPaid: number;
  paymentDate: string;
  paymentMethod: string;
  referenceNumber?: string;
  remarks?: string;
  status: string;
}

export interface DBTransaction {
  id: string;
  transactionId: string;
  date: string;
  memberId?: string;
  memberName?: string;
  type: string;
  description: string;
  credit: number;
  debit: number;
  runningBalance: number;
  status: string;
  referenceId?: string;
}

export interface DBExpense {
  id: string;
  expenseId: string;
  category: string;
  description: string;
  amount: number;
  expenseDate: string;
  paymentMethod: string;
  reference?: string;
  remarks?: string;
  status: string;
}

// Get members - from database or mock
export async function getMembers(): Promise<DBMember[]> {
  if (isSupabaseConfigured()) {
    const result = await querySupabase("members", "select");
    if (result.data) return result.data as DBMember[];
  }
  // Fallback to mock data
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

// Get deposits - from database or mock
export async function getDeposits(): Promise<DBDeposit[]> {
  if (isSupabaseConfigured()) {
    const result = await querySupabase("deposits", "select");
    if (result.data) return result.data as DBDeposit[];
  }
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

// Get withdrawals - from database or mock
export async function getWithdrawals(): Promise<DBWithdrawal[]> {
  if (isSupabaseConfigured()) {
    const result = await querySupabase("withdrawals", "select");
    if (result.data) return result.data as DBWithdrawal[];
  }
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

// Get loans - from database or mock
export async function getLoans(): Promise<DBLoan[]> {
  if (isSupabaseConfigured()) {
    const result = await querySupabase("loans", "select");
    if (result.data) return result.data as DBLoan[];
  }
  return loans.map((l) => ({
    id: l.id,
    loanId: l.loanId,
    memberId: l.memberId,
    memberName: l.memberName,
    principalAmount: l.principalAmount,
    interestRate: l.interestRate,
    interestType: l.interestType,
    duration: l.duration,
    durationUnit: l.durationUnit,
    startDate: l.startDate,
    dueDate: l.dueDate,
    repaymentFrequency: l.repaymentFrequency,
    installmentAmount: l.installmentAmount,
    totalPayable: l.totalPayable,
    estimatedInterest: l.estimatedInterest,
    paidAmount: l.paidAmount,
    outstandingPrincipal: l.outstandingPrincipal,
    outstandingInterest: l.outstandingInterest,
    status: l.status,
    remarks: l.remarks,
  }));
}

// Get repayments - from database or mock
export async function getRepayments(): Promise<DBRepayment[]> {
  if (isSupabaseConfigured()) {
    const result = await querySupabase("repayments", "select");
    if (result.data) return result.data as DBRepayment[];
  }
  return repayments.map((r) => ({
    id: r.id,
    repaymentId: r.repaymentId,
    loanId: r.loanId,
    memberId: r.memberId,
    memberName: r.memberName,
    totalPayment: r.totalPayment,
    principalPaid: r.principalPaid,
    interestPaid: r.interestPaid,
    paymentDate: r.paymentDate,
    paymentMethod: r.paymentMethod,
    referenceNumber: r.referenceNumber,
    remarks: r.remarks,
    status: r.status,
  }));
}

// Get expenses - from database or mock
export async function getExpenses(): Promise<DBExpense[]> {
  if (isSupabaseConfigured()) {
    const result = await querySupabase("expenses", "select");
    if (result.data) return result.data as DBExpense[];
  }
  return expenses.map((e) => ({
    id: e.id,
    expenseId: e.expenseId,
    category: e.category,
    description: e.description,
    amount: e.amount,
    expenseDate: e.expenseDate,
    paymentMethod: e.paymentMethod,
    reference: e.reference,
    remarks: e.remarks,
    status: e.status,
  }));
}

// Get transactions - from database or mock
export async function getTransactions(): Promise<DBTransaction[]> {
  if (isSupabaseConfigured()) {
    const result = await querySupabase("transactions", "select");
    if (result.data) return result.data as DBTransaction[];
  }
  return transactions.map((t) => ({
    id: t.id,
    transactionId: t.transactionId,
    date: t.date,
    memberId: t.memberId,
    memberName: t.memberName,
    type: t.type,
    description: t.description,
    credit: t.credit,
    debit: t.debit,
    runningBalance: t.runningBalance,
    status: t.status,
    referenceId: t.referenceId,
  }));
}

// Get dashboard metrics
export async function getDashboardMetrics() {
  const members = await getMembers();
  const deposits = await getDeposits();
  const withdrawals = await getWithdrawals();
  const loans = await getLoans();
  const expenses = await getExpenses();

  return {
    totalMembers: members.length,
    totalDeposits: deposits.reduce((s, d) => s + d.amount, 0),
    totalWithdrawals: withdrawals.reduce((s, w) => s + w.amount, 0),
    availableBalance:
      deposits.reduce((s, d) => s + d.amount, 0) -
      withdrawals.reduce((s, w) => s + w.amount, 0) -
      expenses.reduce((s, e) => s + e.amount, 0),
    outstandingLoans: loans.reduce((s, l) => s + l.outstandingPrincipal + l.outstandingInterest, 0),
    activeLoans: loans.filter((l) => l.status === "active").length,
    totalExpenses: expenses.reduce((s, e) => s + e.amount, 0),
  };
}