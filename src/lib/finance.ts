// Financial calculation utilities for Phase 02
// These prepare for the production financial calculation engine

export interface LoanCalculationInput {
  principal: number;
  interestRate: number;
  interestType: "simple_flat" | "reducing_balance" | "custom";
  duration: number;
  durationUnit: "days" | "weeks" | "months";
}

export interface LoanCalculationResult {
  principal: number;
  interestRate: number;
  estimatedInterest: number;
  totalPayable: number;
  installmentAmount: number;
  duration: number;
  durationUnit: string;
  note: string;
}

export function calculateLoan(input: LoanCalculationInput): LoanCalculationResult {
  const { principal, interestRate, interestType, duration, durationUnit } = input;

  // Convert duration to months for calculation
  let durationInMonths = duration;
  if (durationUnit === "days") durationInMonths = duration / 30;
  else if (durationUnit === "weeks") durationInMonths = duration / 4;

  let estimatedInterest = 0;

  if (interestType === "simple_flat") {
    // Simple interest: Principal * Rate * Time
    estimatedInterest = principal * (interestRate / 100) * (durationInMonths / 12);
  } else if (interestType === "reducing_balance") {
    // Reducing balance: approximate using average balance
    const monthlyRate = interestRate / 100 / 12;
    let balance = principal;
    let totalInterest = 0;
    const numPayments = Math.max(1, Math.round(durationInMonths));
    const payment = (principal * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
    for (let i = 0; i < numPayments; i++) {
      const interest = balance * monthlyRate;
      totalInterest += interest;
      balance -= payment - interest;
    }
    estimatedInterest = totalInterest;
  } else {
    // Custom: default to simple interest
    estimatedInterest = principal * (interestRate / 100) * (durationInMonths / 12);
  }

  estimatedInterest = Math.round(estimatedInterest);
  const totalPayable = principal + estimatedInterest;
  const installmentAmount = Math.round(totalPayable / Math.max(1, duration));

  return {
    principal,
    interestRate,
    estimatedInterest,
    totalPayable,
    installmentAmount,
    duration,
    durationUnit,
    note: "Illustrative calculation. Production calculations will be implemented in the financial logic phase.",
  };
}

export interface RepaymentAllocation {
  totalPayment: number;
  principalAllocation: number;
  interestAllocation: number;
  remainingPrincipal: number;
  remainingInterest: number;
  remainingTotal: number;
}

export function allocateRepayment(
  outstandingPrincipal: number,
  outstandingInterest: number,
  paymentAmount: number
): RepaymentAllocation {
  // First allocate to interest, then to principal
  const interestAllocation = Math.min(paymentAmount, outstandingInterest);
  let principalAllocation = paymentAmount - interestAllocation;
  principalAllocation = Math.min(principalAllocation, outstandingPrincipal);

  const remainingInterest = Math.max(0, outstandingInterest - interestAllocation);
  const remainingPrincipal = Math.max(0, outstandingPrincipal - principalAllocation);
  const remainingTotal = remainingPrincipal + remainingInterest;

  return {
    totalPayment: paymentAmount,
    principalAllocation,
    interestAllocation,
    remainingPrincipal,
    remainingInterest,
    remainingTotal,
  };
}

export function formatMoney(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const prefix = amount < 0 ? "-" : "";
  return `${prefix}रु. ${formatted}`;
}