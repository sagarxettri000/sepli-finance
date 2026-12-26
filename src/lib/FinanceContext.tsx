"use client";

import { createContext, useContext, useState, useCallback, useMemo, useEffect, ReactNode } from "react";
import type {
  Member,
  Deposit,
  Withdrawal,
  Loan,
  Repayment,
  Transaction,
  Expense,
  AuditLog,
} from "@/types";
import { members as seedMembers } from "@/mocks/members";
import { deposits as seedDeposits } from "@/mocks/deposits";
import { withdrawals as seedWithdrawals } from "@/mocks/withdrawals";
import { loans as seedLoans } from "@/mocks/loans";
import { repayments as seedRepayments } from "@/mocks/repayments";
import { expenses as seedExpenses } from "@/mocks/expenses";
import { transactions as seedTransactions } from "@/mocks/transactions";
import { auditLogs as seedAuditLogs } from "@/mocks/audit-logs";

const STORAGE_KEY = "sepli_finance_data";

interface FinanceState {
  members: Member[];
  deposits: Deposit[];
  withdrawals: Withdrawal[];
  loans: Loan[];
  repayments: Repayment[];
  expenses: Expense[];
  transactions: Transaction[];
  auditLogs: AuditLog[];
}

interface FinanceContextValue extends FinanceState {
  // Member operations
  addMember: (member: Member) => void;
  updateMember: (id: string, updates: Partial<Member>) => void;
  deleteMember: (id: string) => boolean;

  // Deposit operations
  addDeposit: (deposit: Deposit) => void;
  updateDeposit: (id: string, updates: Partial<Deposit>) => void;
  deleteDeposit: (id: string) => boolean;

  // Withdrawal operations
  addWithdrawal: (withdrawal: Withdrawal) => void;

  // Loan operations
  addLoan: (loan: Loan) => void;

  // Repayment operations
  addRepayment: (repayment: Repayment) => void;

  // Expense operations
  addExpense: (expense: Expense) => void;

  // Derived calculations
  totalMembers: number;
  activeMembers: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalExpenses: number;
  interestCollected: number;
  outstandingLoans: number;
  availableCashBalance: number;

  // Member-specific helpers
  getMemberDeposits: (memberId: string) => Deposit[];
  getMemberWithdrawals: (memberId: string) => Withdrawal[];
  getMemberLoans: (memberId: string) => Loan[];
  getMemberTransactions: (memberId: string) => Transaction[];
  getMemberTotalDeposits: (memberId: string) => number;
  getMemberActiveLoans: (memberId: string) => Loan[];
  getMemberOutstandingLoan: (memberId: string) => number;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function safeParse<T>(json: string | null, fallback: T): T {
  if (!json) return fallback;
  try {
    const parsed = JSON.parse(json);
    if (parsed === null || parsed === undefined) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

function getInitialState(): FinanceState {
  if (typeof window === "undefined") {
    return {
      members: seedMembers,
      deposits: seedDeposits,
      withdrawals: seedWithdrawals,
      loans: seedLoans,
      repayments: seedRepayments,
      expenses: seedExpenses,
      transactions: seedTransactions,
      auditLogs: seedAuditLogs,
    };
  }

  const stored = safeParse<FinanceState | null>(
    localStorage.getItem(STORAGE_KEY),
    null
  );

  if (stored && Array.isArray(stored.members)) {
    return {
      members: stored.members || [],
      deposits: stored.deposits || [],
      withdrawals: stored.withdrawals || [],
      loans: stored.loans || [],
      repayments: stored.repayments || [],
      expenses: stored.expenses || [],
      transactions: stored.transactions || [],
      auditLogs: stored.auditLogs || [],
    };
  }

  // First load: seed from mock data
  return {
    members: seedMembers,
    deposits: seedDeposits,
    withdrawals: seedWithdrawals,
    loans: seedLoans,
    repayments: seedRepayments,
    expenses: seedExpenses,
    transactions: seedTransactions,
    auditLogs: seedAuditLogs,
  };
}

function appendAuditLog(
  auditLogs: AuditLog[],
  action: string,
  module: string,
  recordId: string,
  description: string
): AuditLog[] {
  const newLog: AuditLog = {
    id: `audit-${Date.now()}`,
    activityId: `ACT-${String(auditLogs.length + 1).padStart(4, "0")}`,
    administrator: "Administrator",
    action,
    module,
    recordId,
    dateTime: new Date().toISOString(),
    description,
  };
  return [newLog, ...auditLogs];
}

function appendTransaction(
  transactions: Transaction[],
  transaction: Omit<Transaction, "id">
): Transaction[] {
  const newTxn: Transaction = {
    id: `txn-${Date.now()}`,
    ...transaction,
  };
  return [newTxn, ...transactions];
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FinanceState>(getInitialState);

  // Persist to localStorage on every state change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  // Member operations
  const addMember = useCallback((member: Member) => {
    setState((prev) => ({
      ...prev,
      members: [member, ...prev.members],
      auditLogs: appendAuditLog(
        prev.auditLogs,
        "Create",
        "Members",
        member.id,
        `Added new member: ${member.fullName}`
      ),
    }));
  }, []);

  const updateMember = useCallback((id: string, updates: Partial<Member>) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...updates } : m)),
      auditLogs: appendAuditLog(
        prev.auditLogs,
        "Update",
        "Members",
        id,
        `Updated member: ${updates.fullName || id}`
      ),
    }));
  }, []);

  const deleteMember = useCallback((id: string): boolean => {
    let deleted = false;
    setState((prev) => {
      const hasActiveLoans = prev.loans.some(
        (l) => l.memberId === id && l.status === "active"
      );
      if (hasActiveLoans) {
        return prev;
      }
      deleted = true;
      const member = prev.members.find((m) => m.id === id);
      return {
        ...prev,
        members: prev.members.filter((m) => m.id !== id),
        auditLogs: appendAuditLog(
          prev.auditLogs,
          "Delete",
          "Members",
          id,
          `Deleted member: ${member?.fullName || id}`
        ),
      };
    });
    return deleted;
  }, []);

  // Deposit operations
  const addDeposit = useCallback((deposit: Deposit) => {
    setState((prev) => {
      const newTransactions = appendTransaction(prev.transactions, {
        transactionId: deposit.transactionId,
        date: deposit.depositDate,
        memberId: deposit.memberId,
        memberName: deposit.memberName,
        type: "deposit",
        description: `Deposit by ${deposit.memberName}`,
        credit: deposit.amount,
        debit: 0,
        runningBalance: 0,
        status: deposit.status,
        referenceId: deposit.id,
      });
      return {
        ...prev,
        deposits: [deposit, ...prev.deposits],
        transactions: newTransactions,
        auditLogs: appendAuditLog(
          prev.auditLogs,
          "Create",
          "Deposits",
          deposit.id,
          `Recorded deposit of ${deposit.amount} for ${deposit.memberName}`
        ),
      };
    });
  }, []);

  // Deposit update operations
  const updateDeposit = useCallback((id: string, updates: Partial<Deposit>) => {
    setState((prev) => {
      const existingDeposit = prev.deposits.find((d) => d.id === id);
      if (!existingDeposit) return prev;

      const updatedDeposits = prev.deposits.map((d) =>
        d.id === id ? { ...d, ...updates } : d
      );

      // If status changed to completed, add audit log
      let auditLogs = prev.auditLogs;
      if (updates.status === "completed" && existingDeposit.status !== "completed") {
        auditLogs = appendAuditLog(
          auditLogs,
          "Approve",
          "Deposits",
          id,
          `Approved deposit ${existingDeposit.transactionId} (रु. ${Number(existingDeposit.amount) || 0}) for ${existingDeposit.memberName}`
        );
      } else if (updates.status && updates.status !== existingDeposit.status) {
        auditLogs = appendAuditLog(
          auditLogs,
          "Update",
          "Deposits",
          id,
          `Updated deposit ${existingDeposit.transactionId} status to ${updates.status}`
        );
      } else {
        auditLogs = appendAuditLog(
          auditLogs,
          "Update",
          "Deposits",
          id,
          `Updated deposit ${existingDeposit.transactionId}`
        );
      }

      return {
        ...prev,
        deposits: updatedDeposits,
        auditLogs,
      };
    });
  }, []);

  // Deposit delete operations
  const deleteDeposit = useCallback((id: string): boolean => {
    let deleted = false;
    setState((prev) => {
      const deposit = prev.deposits.find((d) => d.id === id);
      if (!deposit) return prev;
      deleted = true;
      return {
        ...prev,
        deposits: prev.deposits.filter((d) => d.id !== id),
        auditLogs: appendAuditLog(
          prev.auditLogs,
          "Delete",
          "Deposits",
          id,
          `Deleted deposit ${deposit.transactionId} (रु. ${Number(deposit.amount) || 0}) for ${deposit.memberName}`
        ),
      };
    });
    return deleted;
  }, []);

  // Withdrawal operations
  const addWithdrawal = useCallback((withdrawal: Withdrawal) => {
    setState((prev) => {
      const newTransactions = appendTransaction(prev.transactions, {
        transactionId: withdrawal.transactionId,
        date: withdrawal.withdrawalDate,
        memberId: withdrawal.memberId,
        memberName: withdrawal.memberName,
        type: "withdrawal",
        description: `Withdrawal by ${withdrawal.memberName}`,
        credit: 0,
        debit: withdrawal.amount,
        runningBalance: 0,
        status: withdrawal.status,
        referenceId: withdrawal.id,
      });
      return {
        ...prev,
        withdrawals: [withdrawal, ...prev.withdrawals],
        transactions: newTransactions,
        auditLogs: appendAuditLog(
          prev.auditLogs,
          "Create",
          "Withdrawals",
          withdrawal.id,
          `Recorded withdrawal of ${withdrawal.amount} for ${withdrawal.memberName}`
        ),
      };
    });
  }, []);

  // Loan operations
  const addLoan = useCallback((loan: Loan) => {
    // Data validation restriction: a member may not receive a new loan while
    // they still have an active or overdue loan with an outstanding balance.
    setState((prev) => {
      // Data validation restriction: a member may not receive a new loan while
      // they still have an active or overdue loan with an outstanding balance.
      const hasActiveLoan = prev.loans.some(
        (l) =>
          l.memberId === loan.memberId &&
          (l.status === "active" || l.status === "overdue") &&
          (Number(l.outstandingPrincipal) || 0) +
            (Number(l.outstandingInterest) || 0) >
            0
      );
      if (hasActiveLoan) return prev;
      const newTransactions = appendTransaction(prev.transactions, {
        transactionId: loan.loanId,
        date: loan.startDate,
        memberId: loan.memberId,
        memberName: loan.memberName,
        type: "loan_issued",
        description: `Loan issued to ${loan.memberName}`,
        credit: 0,
        debit: loan.principalAmount,
        runningBalance: 0,
        status: "completed",
        referenceId: loan.id,
      });
      return {
        ...prev,
        loans: [loan, ...prev.loans],
        transactions: newTransactions,
        auditLogs: appendAuditLog(
          prev.auditLogs,
          "Create",
          "Loans",
          loan.id,
          `Issued loan of ${loan.principalAmount} to ${loan.memberName}`
        ),
      };
    });
  }, []);

  // Repayment operations
  const addRepayment = useCallback((repayment: Repayment) => {
    setState((prev) => {
      const newTransactions = appendTransaction(prev.transactions, {
        transactionId: repayment.repaymentId,
        date: repayment.paymentDate,
        memberId: repayment.memberId,
        memberName: repayment.memberName,
        type: "loan_repayment",
        description: `Loan repayment by ${repayment.memberName}`,
        credit: repayment.totalPayment,
        debit: 0,
        runningBalance: 0,
        status: repayment.status,
        referenceId: repayment.id,
      });

      // Update loan outstanding
      const updatedLoans = prev.loans.map((l) => {
        if (l.id === repayment.loanId) {
          return {
            ...l,
            paidAmount: (l.paidAmount || 0) + repayment.totalPayment,
            outstandingPrincipal: Math.max(
              0,
              l.outstandingPrincipal - repayment.principalPaid
            ),
            outstandingInterest: Math.max(
              0,
              l.outstandingInterest - repayment.interestPaid
            ),
            status:
              l.outstandingPrincipal - repayment.principalPaid <= 0
                ? ("completed" as const)
                : l.status,
          };
        }
        return l;
      });

      return {
        ...prev,
        repayments: [repayment, ...prev.repayments],
        loans: updatedLoans,
        transactions: newTransactions,
        auditLogs: appendAuditLog(
          prev.auditLogs,
          "Create",
          "Repayments",
          repayment.id,
          `Recorded repayment of ${repayment.totalPayment} from ${repayment.memberName}`
        ),
      };
    });
  }, []);

  // Expense operations
  const addExpense = useCallback((expense: Expense) => {
    setState((prev) => {
      const newTransactions = appendTransaction(prev.transactions, {
        transactionId: expense.expenseId,
        date: expense.expenseDate,
        type: "expense",
        description: `Expense: ${expense.description}`,
        credit: 0,
        debit: expense.amount,
        runningBalance: 0,
        status: "completed",
        referenceId: expense.id,
      });
      return {
        ...prev,
        expenses: [expense, ...prev.expenses],
        transactions: newTransactions,
        auditLogs: appendAuditLog(
          prev.auditLogs,
          "Create",
          "Expenses",
          expense.id,
          `Recorded expense of ${expense.amount}: ${expense.description}`
        ),
      };
    });
  }, []);

  // Derived calculations
  const totalMembers = state.members.length;
  const activeMembers = state.members.filter((m) => m.status === "active").length;
  const totalDeposits = state.deposits.reduce(
    (s, d) => s + (Number(d.amount) || 0),
    0
  );
  const totalWithdrawals = state.withdrawals.reduce(
    (s, w) => s + (Number(w.amount) || 0),
    0
  );
  const totalExpenses = state.expenses.reduce(
    (s, e) => s + (Number(e.amount) || 0),
    0
  );
  const interestCollected = state.repayments.reduce(
    (s, r) => s + (Number(r.interestPaid) || 0),
    0
  );
  const outstandingLoans = state.loans.reduce((s, l) => {
    if (l.status === "active" || l.status === "overdue" || l.status === "pending") {
      return s + (Number(l.outstandingPrincipal) || 0);
    }
    return s;
  }, 0);
  const totalLoanRepayments = state.repayments.reduce(
    (s, r) => s + (Number(r.totalPayment) || 0),
    0
  );
  const totalLoansDisbursed = state.loans.reduce(
    (s, l) => s + (Number(l.principalAmount) || 0),
    0
  );
  const availableCashBalance =
    totalDeposits + totalLoanRepayments - (totalWithdrawals + totalLoansDisbursed + totalExpenses);

  // Member-specific helpers
  const getMemberDeposits = useCallback(
    (memberId: string) => state.deposits.filter((d) => d.memberId === memberId),
    [state.deposits]
  );
  const getMemberWithdrawals = useCallback(
    (memberId: string) => state.withdrawals.filter((w) => w.memberId === memberId),
    [state.withdrawals]
  );
  const getMemberLoans = useCallback(
    (memberId: string) => state.loans.filter((l) => l.memberId === memberId),
    [state.loans]
  );
  const getMemberTransactions = useCallback(
    (memberId: string) =>
      state.transactions
        .filter((t) => t.memberId === memberId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.transactions]
  );
  const getMemberTotalDeposits = useCallback(
    (memberId: string) =>
      state.deposits
        .filter((d) => d.memberId === memberId)
        .reduce((s, d) => s + (Number(d.amount) || 0), 0),
    [state.deposits]
  );
  const getMemberActiveLoans = useCallback(
    (memberId: string) =>
      state.loans.filter(
        (l) => l.memberId === memberId && (l.status === "active" || l.status === "overdue" || l.status === "pending")
      ),
    [state.loans]
  );
  const getMemberOutstandingLoan = useCallback(
    (memberId: string) =>
      state.loans
        .filter((l) => l.memberId === memberId)
        .reduce(
          (s, l) => s + (Number(l.outstandingPrincipal) || 0) + (Number(l.outstandingInterest) || 0),
          0
        ),
    [state.loans]
  );

  const value: FinanceContextValue = {
    ...state,
    addMember,
    updateMember,
    deleteMember,
    addDeposit,
    updateDeposit,
    deleteDeposit,
    addWithdrawal,
    addLoan,
    addRepayment,
    addExpense,
    totalMembers,
    activeMembers,
    totalDeposits,
    totalWithdrawals,
    totalExpenses,
    interestCollected,
    outstandingLoans,
    availableCashBalance,
    getMemberDeposits,
    getMemberWithdrawals,
    getMemberLoans,
    getMemberTransactions,
    getMemberTotalDeposits,
    getMemberActiveLoans,
    getMemberOutstandingLoan,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error("useFinance must be used within a FinanceProvider");
  }
  return context;
}