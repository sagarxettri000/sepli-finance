// Database schema for SEPLI FINANCE
// These tables will be created in Supabase/PostgreSQL

export const SCHEMA = {
  members: `
    CREATE TABLE IF NOT EXISTS members (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      member_id VARCHAR(20) UNIQUE NOT NULL,
      full_name VARCHAR(100) NOT NULL,
      phone VARCHAR(20) UNIQUE NOT NULL,
      photo_url TEXT,
      status VARCHAR(20) DEFAULT 'active',
      date_joined DATE NOT NULL,
      total_savings DECIMAL(15,2) DEFAULT 0,
      total_deposits DECIMAL(15,2) DEFAULT 0,
      total_withdrawals DECIMAL(15,2) DEFAULT 0,
      active_loan DECIMAL(15,2) DEFAULT 0,
      outstanding_loan DECIMAL(15,2) DEFAULT 0,
      total_repayments DECIMAL(15,2) DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `,
  deposits: `
    CREATE TABLE IF NOT EXISTS deposits (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      transaction_id VARCHAR(20) UNIQUE NOT NULL,
      member_id UUID REFERENCES members(id),
      amount DECIMAL(15,2) NOT NULL,
      deposit_date DATE NOT NULL,
      payment_method VARCHAR(20) NOT NULL,
      reference_number VARCHAR(50),
      remarks TEXT,
      status VARCHAR(20) DEFAULT 'completed',
      created_at TIMESTAMP DEFAULT NOW()
    );
  `,
  withdrawals: `
    CREATE TABLE IF NOT EXISTS withdrawals (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      transaction_id VARCHAR(20) UNIQUE NOT NULL,
      member_id UUID REFERENCES members(id),
      amount DECIMAL(15,2) NOT NULL,
      withdrawal_date DATE NOT NULL,
      payment_method VARCHAR(20) NOT NULL,
      reason TEXT,
      remarks TEXT,
      status VARCHAR(20) DEFAULT 'completed',
      created_at TIMESTAMP DEFAULT NOW()
    );
  `,
  loans: `
    CREATE TABLE IF NOT EXISTS loans (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      loan_id VARCHAR(20) UNIQUE NOT NULL,
      member_id UUID REFERENCES members(id),
      principal_amount DECIMAL(15,2) NOT NULL,
      interest_rate DECIMAL(5,2) NOT NULL,
      interest_type VARCHAR(30) NOT NULL,
      interest_frequency VARCHAR(20) NOT NULL,
      duration INTEGER NOT NULL,
      duration_unit VARCHAR(10) NOT NULL,
      start_date DATE NOT NULL,
      due_date DATE NOT NULL,
      repayment_frequency VARCHAR(20) NOT NULL,
      installment_amount DECIMAL(15,2) NOT NULL,
      total_payable DECIMAL(15,2) NOT NULL,
      estimated_interest DECIMAL(15,2) NOT NULL,
      paid_amount DECIMAL(15,2) DEFAULT 0,
      outstanding_principal DECIMAL(15,2) NOT NULL,
      outstanding_interest DECIMAL(15,2) NOT NULL,
      status VARCHAR(20) DEFAULT 'active',
      remarks TEXT,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `,
  repayments: `
    CREATE TABLE IF NOT EXISTS repayments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      repayment_id VARCHAR(20) UNIQUE NOT NULL,
      loan_id UUID REFERENCES loans(id),
      member_id UUID REFERENCES members(id),
      total_payment DECIMAL(15,2) NOT NULL,
      principal_paid DECIMAL(15,2) NOT NULL,
      interest_paid DECIMAL(15,2) NOT NULL,
      payment_date DATE NOT NULL,
      payment_method VARCHAR(20) NOT NULL,
      reference_number VARCHAR(50),
      remarks TEXT,
      status VARCHAR(20) DEFAULT 'completed',
      created_at TIMESTAMP DEFAULT NOW()
    );
  `,
  transactions: `
    CREATE TABLE IF NOT EXISTS transactions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      transaction_id VARCHAR(20) UNIQUE NOT NULL,
      date DATE NOT NULL,
      member_id UUID REFERENCES members(id),
      type VARCHAR(30) NOT NULL,
      description TEXT NOT NULL,
      credit DECIMAL(15,2) DEFAULT 0,
      debit DECIMAL(15,2) DEFAULT 0,
      running_balance DECIMAL(15,2) NOT NULL,
      status VARCHAR(20) DEFAULT 'completed',
      reference_id UUID,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `,
  expenses: `
    CREATE TABLE IF NOT EXISTS expenses (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      expense_id VARCHAR(20) UNIQUE NOT NULL,
      category VARCHAR(30) NOT NULL,
      description TEXT,
      amount DECIMAL(15,2) NOT NULL,
      expense_date DATE NOT NULL,
      payment_method VARCHAR(20) NOT NULL,
      reference VARCHAR(50),
      remarks TEXT,
      status VARCHAR(20) DEFAULT 'paid',
      created_at TIMESTAMP DEFAULT NOW()
    );
  `,
  audit_logs: `
    CREATE TABLE IF NOT EXISTS audit_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      activity_id VARCHAR(20) UNIQUE NOT NULL,
      administrator VARCHAR(100) NOT NULL,
      action VARCHAR(50) NOT NULL,
      module VARCHAR(50) NOT NULL,
      record_id VARCHAR(50) NOT NULL,
      date_time TIMESTAMP NOT NULL,
      description TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `,
};

// Migration script to create all tables
export function getMigrationSQL(): string {
  return Object.values(SCHEMA).join("\n");
}