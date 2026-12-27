"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  ArrowDownToLine,
  CalendarCheck,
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
  { label: "Monthly Collection", href: "/monthly-collection", icon: CalendarCheck },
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
        "h-full bg-[#F4F4F5] border-r border-[#E4E4E7] flex-shrink-0 flex flex-col transition-all duration-200",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex items-center justify-between px-4 h-14 border-b border-[#E4E4E7]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-[#18181B] flex items-center justify-center text-white text-xs font-bold">
            SF
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-[#111827]">SEPLI FINANCE</span>
              <span className="text-[10px] text-[#6B7280]">Finance Management System</span>
            </div>
          )}
        </div>
        <button
          onClick={onToggle}
          className="p-1 rounded-md hover:bg-[#E4E4E7] transition-colors md:hidden"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <Menu className="h-4 w-4" strokeWidth={1.5} /> : <X className="h-4 w-4" strokeWidth={1.5} />}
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
                  "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150",
                  isActive
                    ? "text-white"
                    : "text-[#111827] hover:bg-[#E4E4E7]"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-pill"
                    className="absolute inset-0 bg-[#18181B] rounded-lg"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <Icon className="h-4 w-4 flex-shrink-0 relative z-10" strokeWidth={1.5} />
                {!collapsed && <span className="truncate relative z-10">{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-[#E4E4E7] p-3">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-md bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center">
            <User className="h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-xs font-medium text-[#111827]">Administrator</span>
              <span className="text-[10px] text-[#6B7280]">System Admin</span>
            </div>
          )}
        </div>
        {!collapsed && (
          <button
            onClick={() => {
              window.dispatchEvent(new Event("sidebar:toggle"));
              window.location.href = "/";
            }}
            className="flex items-center gap-2 w-full text-left text-xs text-[#DC2626] hover:bg-[#DC2626]/10 rounded-lg px-2 py-1.5 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Logout</span>
          </button>
        )}
      </div>
    </aside>
  );
}