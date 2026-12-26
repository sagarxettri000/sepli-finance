"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { formatCurrency } from "@/lib/format";

export function FinancialChart({ data, title }: { data: any[]; title?: string }) {
  return (
    <div className="bg-white rounded-lg border border-border p-4">
      {title && <h3 className="text-sm font-medium text-secondary-text mb-3">{title}</h3>}
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
          <Tooltip
            formatter={(value) => formatCurrency(Number(value))}
            contentStyle={{ fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="deposits" fill="#166534" name="Deposits" />
          <Bar dataKey="withdrawals" fill="#D97706" name="Withdrawals" />
          <Bar dataKey="expenses" fill="#DC2626" name="Expenses" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}