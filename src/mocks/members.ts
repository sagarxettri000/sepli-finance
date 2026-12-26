import type { Member } from "@/types";

const nepaliNames = [
  "Ram Bahadur Thapa",
  "Sita Kumari Sharma",
  "Hari Prasad Poudel",
  "Gita Devi Adhikari",
  "Krishna Prasad Koirala",
  "Maya Kumari Gurung",
  "Bishnu Prasad Ghimire",
  "Radha Kumari Rai",
  "Suresh Kumar Shrestha",
  "Anita Kumari Tamang",
  "Prakash Bahadur Magar",
  "Sushila Devi Joshi",
  "Dipak Kumar Limbu",
  "Kamala Kumari Bhandari",
  "Rajesh Kumar Karki",
  "Sarita Kumari Paudel",
  "Nabin Kumar Khadka",
  "Bimala Devi Chhetri",
  "Sunil Kumar Rana",
  "Puja Kumari Thapa",
];

function randomPhone(): string {
  const prefixes = ["9841", "9851", "9860", "9801", "9741", "9823", "9812", "9845"];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const rest = Math.floor(100000 + Math.random() * 900000).toString();
  return `${prefix}${rest}`;
}

function randomDate(start: Date, end: Date): string {
  const d = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return d.toISOString().split("T")[0];
}

export const members: Member[] = nepaliNames.map((name, i) => {
  const statuses: Member["status"][] = ["active", "active", "active", "active", "inactive", "suspended"];
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  const totalDeposits = Math.round((5000 + Math.random() * 95000) / 100) * 100;
  const totalWithdrawals = Math.round((Math.random() * totalDeposits * 0.6) / 100) * 100;
  const totalSavings = totalDeposits - totalWithdrawals;
  const hasLoan = Math.random() > 0.6;
  const activeLoan = hasLoan ? Math.round((10000 + Math.random() * 90000) / 1000) * 1000 : 0;
  const outstandingLoan = hasLoan ? Math.round(activeLoan * (0.3 + Math.random() * 0.7)) : 0;
  const totalRepayments = hasLoan ? activeLoan - outstandingLoan : 0;

  return {
    id: `member-${i + 1}`,
    memberId: `M${String(i + 1).padStart(4, "0")}`,
    fullName: name,
    phone: randomPhone(),
    status,
    dateJoined: randomDate(new Date("2024-01-01"), new Date("2025-12-01")),
    totalSavings,
    totalDeposits,
    totalWithdrawals,
    activeLoan,
    outstandingLoan,
    totalRepayments,
  };
});