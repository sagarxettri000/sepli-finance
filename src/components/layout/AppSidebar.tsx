"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  Banknote,
  Receipt,
  ArrowLeftRight,
  Wallet,
  FileBarChart,
  ScrollText,
  Settings,
  Menu,
  X,
  LogOut,
  User,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Members", href: "/members", icon: Users },
  { label: "Deposits", href: "/deposits", icon: ArrowDownToLine },
  { label: "Withdrawals", href: "/withdrawals", icon: ArrowUpFromLine },
  { label: "Loans", href: "/loans", icon: Banknote },
  { label: "Loan Repayments", href: "/repayments", icon: Receipt },
  { label: "Transactions", href: "/transactions", icon: ArrowLeftRight },
  { label: "Expenses", href: "/expenses", icon: Wallet },
  { label: "Reports", href: "/reports", icon: FileBarChart },
  { label: "Audit Logs", href: "/audit-logs", icon: ScrollText },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function AppSidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "h-full bg-white border-r border-border flex-shrink-0 flex flex-col transition-all duration-200",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex items-center justify-between px-4 h-14 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-white text-xs font-bold">
            SF
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-main-text">SEPLI FINANCE</span>
              <span className="text-[10px] text-secondary-text">Finance Management System</span>
            </div>
          )}
        </div>
        <button
          onClick={onToggle}
          className="p-1 rounded-md hover:bg-border transition-colors md:hidden"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-primary text-white"
                    : "text-main-text hover:bg-border"
                )}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-border p-3">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center">
            <User className="h-4 w-4 text-secondary-text" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-xs font-medium text-main-text">Administrator</span>
              <span className="text-[10px] text-secondary-text">System Admin</span>
            </div>
          )}
        </div>
        {!collapsed && (
          <button
            onClick={() => alert("Logging out...")}
            className="flex items-center gap-2 w-full text-left text-xs text-danger hover:bg-danger/10 rounded-md px-2 py-1.5 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        )}
      </div>
    </aside>
  );
}