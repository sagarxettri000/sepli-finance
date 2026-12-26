// Database abstraction layer for SEPLI FINANCE
// Connects to Supabase when configured, uses mock data as fallback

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

// Helper to map Supabase row to DBMember
function mapMember(row: any): DBMember {
  return {
    id: row.id,
    memberId: row.member_id || row.memberId,
    fullName: row.full_name || row.fullName,
    phone: row.phone,
    photo: row.photo_url || row.photo,
    status: row.status,
    dateJoined: row.date_joined || row.dateJoined,
    totalSavings: row.total_savings || row.totalSavings || 0,
    totalDeposits: row.total_deposits || row.totalDeposits || 0,
    totalWithdrawals: row.total_withdrawals || row.totalWithdrawals || 0,
    activeLoan: row.active_loan || row.activeLoan || 0,
    outstandingLoan: row.outstanding_loan || row.outstandingLoan || 0,
    totalRepayments: row.total_repayments || row.totalRepayments || 0,
  };
}

// Get members - from database or mock
export async function getMembers(): Promise<DBMember[]> {
  if (isSupabaseConfigured()) {
    const result = await querySupabase("members", "select");
    if (result.data && Array.isArray(result.data) && result.data.length > 0) {
      return result.data.map(mapMember);
    }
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
    if (result.data && Array.isArray(result.data) && result.data.length > 0) {
      return result.data.map((row: any) => ({
        id: row.id,
        transactionId: row.transaction_id || row.transactionId,
        memberId: row.member_id || row.memberId,
        memberName: row.member_name || row.memberName,
        amount: row.amount,
        depositDate: row.deposit_date || row.depositDate,
        paymentMethod: row.payment_method || row.paymentMethod,
        referenceNumber: row.reference_number || row.referenceNumber,
        remarks: row.remarks,
        status: row.status,
      }));
    }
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
    if (result.data && Array.isArray(result.data) && result.data.length > 0) {
      return result.data.map((row: any) => ({
        id: row.id,
        transactionId: row.transaction_id || row.transactionId,
        memberId: row.member_id || row.memberId,
        memberName: row.member_name || row.memberName,
        amount: row.amount,
        withdrawalDate: row.withdrawal_date || row.withdrawalDate,
        paymentMethod: row.payment_method || row.paymentMethod,
        reason: row.reason,
        remarks: row.remarks,
        status: row.status,
      }));
    }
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
    if (result.data && Array.isArray(result.data) && result.data.length > 0) {
      return result.data.map((row: any) => ({
        id: row.id,
        loanId: row.loan_id || row.loanId,
        memberId: row.member_id || row.memberId,
        memberName: row.member_name || row.memberName,
        principalAmount: row.principal_amount || row.principalAmount,
        interestRate: row.interest_rate || row.interestRate,
        interestType: row.interest_type || row.interestType,
        duration: row.duration,
        durationUnit: row.duration_unit || row.durationUnit,
        startDate: row.start_date || row.startDate,
        dueDate: row.due_date || row.dueDate,
        repaymentFrequency: row.repayment_frequency || row.repaymentFrequency,
        installmentAmount: row.installment_amount || row.installmentAmount,
        totalPayable: row.total_payable || row.totalPayable,
        estimatedInterest: row.estimated_interest || row.estimatedInterest,
        paidAmount: row.paid_amount || row.paidAmount || 0,
        outstandingPrincipal: row.outstanding_principal || row.outstandingPrincipal,
        outstandingInterest: row.outstanding_interest || row.outstandingInterest,
        status: row.status,
        remarks: row.remarks,
      }));
    }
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
    if (result.data && Array.isArray(result.data) && result.data.length > 0) {
      return result.data.map((row: any) => ({
        id: row.id,
        repaymentId: row.repayment_id || row.repaymentId,
        loanId: row.loan_id || row.loanId,
        memberId: row.member_id || row.memberId,
        memberName: row.member_name || row.memberName,
        totalPayment: row.total_payment || row.totalPayment,
        principalPaid: row.principal_paid || row.principalPaid,
        interestPaid: row.interest_paid || row.interestPaid,
        paymentDate: row.payment_date || row.paymentDate,
        paymentMethod: row.payment_method || row.paymentMethod,
        referenceNumber: row.reference_number || row.referenceNumber,
        remarks: row.remarks,
        status: row.status,
      }));
    }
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
    if (result.data && Array.isArray(result.data) && result.data.length > 0) {
      return result.data.map((row: any) => ({
        id: row.id,
        expenseId: row.expense_id || row.expenseId,
        category: row.category,
        description: row.description,
        amount: row.amount,
        expenseDate: row.expense_date || row.expenseDate,
        paymentMethod: row.payment_method || row.paymentMethod,
        reference: row.reference,
        remarks: row.remarks,
        status: row.status,
      }));
    }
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
    if (result.data && Array.isArray(result.data) && result.data.length > 0) {
      return result.data.map((row: any) => ({
        id: row.id,
        transactionId: row.transaction_id || row.transactionId,
        date: row.date,
        memberId: row.member_id || row.memberId,
        memberName: row.member_name || row.memberName,
        type: row.type,
        description: row.description,
        credit: row.credit || 0,
        debit: row.debit || 0,
        runningBalance: row.running_balance || row.runningBalance,
        status: row.status,
        referenceId: row.reference_id || row.referenceId,
      }));
    }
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