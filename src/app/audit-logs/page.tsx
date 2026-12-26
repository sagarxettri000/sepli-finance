"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { useFinance } from "@/lib/FinanceContext";
import type { AuditLog } from "@/types";

export default function AuditLogsPage() {
  const finance = useFinance();
  const [moduleFilter, setModuleFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");

  const modules = Array.from(new Set(finance.auditLogs.map((l) => l.module)));
  const actions = Array.from(new Set(finance.auditLogs.map((l) => l.action)));

  const filtered = finance.auditLogs.filter((l) => {
    if (moduleFilter !== "all" && l.module !== moduleFilter) return false;
    if (actionFilter !== "all" && l.action !== actionFilter) return false;
    return true;
  });

  const columns = [
    { header: "Activity ID", accessorKey: "activityId" },
    { header: "Administrator", accessorKey: "administrator" },
    { header: "Action", accessorKey: "action" },
    { header: "Module", accessorKey: "module" },
    { header: "Record ID", accessorKey: "recordId" },
    {
      header: "Date & Time",
      accessorKey: "dateTime",
      cell: ({ row }: any) => formatDateTime(row.original.dateTime),
    },
    { header: "Description", accessorKey: "description" },
  ];

  return (
    <AppShell title="Audit Logs" description="Track administrative activities.">
      <PageContainer>
        <div className="p-6 space-y-4">
          <PageHeader title="Audit Logs" description="Track administrative activities." />

          <div className="flex flex-wrap gap-3">
            <div>
              <label className="text-xs text-secondary-text mr-2">Module:</label>
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-md border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">All Modules</option>
                {modules.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-secondary-text mr-2">Action:</label>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-md border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">All Actions</option>
                {actions.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filtered}
            pageSize={15}
            searchPlaceholder="Search audit logs..."
            emptyMessage="No audit logs found."
          />

          <p className="text-xs text-secondary-text">
            Audit logs are immutable records. Frontend mock logs are for interface demonstration only.
          </p>
        </div>
      </PageContainer>
    </AppShell>
  );
}