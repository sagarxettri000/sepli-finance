export type MemberStatus = "active" | "inactive" | "suspended";

export type PaymentMethod = "cash" | "bank_transfer" | "other";

export type TransactionType =
  | "deposit"
  | "withdrawal"
  | "loan_issued"
  | "loan_repayment"
  | "interest_received"
  | "expense"
  | "adjustment";

export type TransactionStatus = "completed" | "pending" | "failed" | "reversed";

export type LoanStatus = "active" | "completed" | "overdue" | "pending" | "defaulted";

export type InterestType = "simple_flat" | "reducing_balance" | "custom";

export type InterestFrequency = "monthly" | "weekly" | "daily";

export type RepaymentFrequency = "weekly" | "monthly" | "custom";

export type DurationUnit = "days" | "weeks" | "months";

export type ExpenseCategory = "administration" | "office" | "maintenance" | "other";

export type ExpenseStatus = "paid" | "pending" | "cancelled";

export type RepaymentStatus = "completed" | "pending" | "failed";

export interface Member {
  id: string;
  memberId: string;
  fullName: string;
  phone: string;
  photo?: string;
  status: MemberStatus;
  dateJoined: string;
  totalSavings: number;
  totalDeposits: number;
  totalWithdrawals: number;
  activeLoan: number;
  outstandingLoan: number;
  totalRepayments: number;
}

export interface Deposit {
  id: string;
  transactionId: string;
  memberId: string;
  memberName: string;
  amount: number;
  depositDate: string;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  remarks?: string;
  source?: string;
  note?: string;
  status: TransactionStatus;
}

export interface Withdrawal {
  id: string;
  transactionId: string;
  memberId: string;
  memberName: string;
  amount: number;
  withdrawalDate: string;
  paymentMethod: PaymentMethod;
  reason?: string;
  remarks?: string;
  status: TransactionStatus;
}

export interface Loan {
  id: string;
  loanId: string;
  memberId: string;
  memberName: string;
  principalAmount: number;
  interestRate: number;
  interestType: InterestType;
  interestFrequency: InterestFrequency;
  duration: number;
  durationUnit: DurationUnit;
  startDate: string;
  dueDate: string;
  repaymentFrequency: RepaymentFrequency;
  installmentAmount: number;
  totalPayable: number;
  estimatedInterest: number;
  paidAmount: number;
  outstandingPrincipal: number;
  outstandingInterest: number;
  status: LoanStatus;
  remarks?: string;
}

export interface Repayment {
  id: string;
  repaymentId: string;
  loanId: string;
  memberId: string;
  memberName: string;
  totalPayment: number;
  principalPaid: number;
  interestPaid: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  remarks?: string;
  status: RepaymentStatus;
}

export interface Transaction {
  id: string;
  transactionId: string;
  date: string;
  memberId?: string;
  memberName?: string;
  type: TransactionType;
  description: string;
  credit: number;
  debit: number;
  runningBalance: number;
  status: TransactionStatus;
  referenceId?: string;
}

export interface Expense {
  id: string;
  expenseId: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  expenseDate: string;
  paymentMethod: PaymentMethod;
  reference?: string;
  remarks?: string;
  status: ExpenseStatus;
}

export interface AuditLog {
  id: string;
  activityId: string;
  administrator: string;
  action: string;
  module: string;
  recordId: string;
  dateTime: string;
  description: string;
}

export interface Installment {
  id: string;
  loanId: string;
  installmentNumber: number;
  dueDate: string;
  amount: number;
  principal: number;
  interest: number;
  paidAmount: number;
  status: "paid" | "pending" | "overdue";
  paidDate?: string;
}

export interface Settings {
  appName: string;
  groupName: string;
  currency: string;
  dateFormat: string;
  timezone: string;
  language: string;
  defaultInterestRate: number;
  defaultInterestType: InterestType;
  defaultLoanDuration: number;
  defaultRepaymentFrequency: RepaymentFrequency;
  latePaymentPolicy: string;
}