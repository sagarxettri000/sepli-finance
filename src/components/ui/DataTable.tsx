"use client";

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";

interface DataTableProps {
  columns: { header: string; accessorKey?: string; id?: string }[];
  data: any[];
  pageSize?: number;
  searchPlaceholder?: string;
  emptyMessage?: string;
}

export function DataTable({
  columns,
  data,
  pageSize = 10,
  searchPlaceholder = "Search...",
  emptyMessage = "No data found.",
}: DataTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);

  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    const term = searchTerm.toLowerCase();
    return data.filter(
      (item) =>
        Object.values(item)
          .map((v) => String(v).toLowerCase())
          .some((v) => v.includes(term))
    );
  }, [searchTerm, data]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const currentPageData = useMemo(() => {
    const start = page * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, page, pageSize]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="px-3 py-2 text-sm rounded-md border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary w-full sm:w-64"
        />
        <span className="text-xs text-secondary-text">
          {filteredData.length} of {data.length} results
        </span>
      </div>

      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={col.accessorKey || col.id || idx}
                  className="px-4 py-3 text-left font-medium text-secondary-text whitespace-nowrap"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentPageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-secondary-text">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              <>
                {currentPageData.map((row, idx) => (
                  <tr key={row.id || idx} className="border-t border-border hover:bg-muted/50">
                    {columns.map((col, idx) => {
                      const val = col.accessorKey ? row[col.accessorKey] : "";
                      return (
                        <td key={col.accessorKey || col.id || idx} className="px-4 py-3 whitespace-nowrap">
                          {typeof val === "number" ? (
                            <span className="money-amount">{val.toLocaleString()}</span>
                          ) : (
                            <span>{String(val ?? "")}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-xs text-secondary-text">
          Page {page + 1} of {totalPages}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="p-1.5 rounded-md border border-border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-border"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="p-1.5 rounded-md border border-border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-border"
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}