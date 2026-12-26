"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Search,
  Bell,
  User as UserIcon,
  Menu,
} from "lucide-react";

export function AppHeader({
  title,
  description,
  onSearch,
  searchValue,
}: {
  title: string;
  description?: string;
  onSearch?: (value: string) => void;
  searchValue?: string;
}) {
  const [localSearch, setLocalSearch] = useState(searchValue || "");

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="border-b border-[#E4E4E7] bg-white">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <button
            aria-label="Open sidebar"
            className="md:hidden p-1 rounded-md hover:bg-[#F4F4F5]"
            onClick={() => window.dispatchEvent(new Event("sidebar:toggle"))}
          >
            <Menu className="h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-[#111827]">{title}</h1>
            {description && (
              <p className="text-sm text-[#6B7280]">{description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onSearch && (
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280] h-4 w-4" strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Search..."
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  onSearch(e.target.value);
                }}
                className="pl-9 pr-3 py-1.5 text-sm rounded-lg border border-[#E4E4E7] focus:outline-none focus:ring-2 focus:ring-[#18181B] w-48 transition-colors duration-150 hover:border-[#D4D4D8]"
              />
            </div>
          )}

          <div className="hidden sm:flex items-center px-3 py-1.5 rounded-lg border border-[#E4E4E7] text-xs text-[#6B7280] tabular-nums">
            {today}
          </div>

          <button
            aria-label="Notifications"
            className="relative p-1.5 rounded-lg border border-[#E4E4E7] hover:bg-[#F4F4F5] transition-colors duration-150"
          >
            <Bell className="h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-[#DC2626]" />
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E4E4E7]">
            <div className="w-6 h-6 rounded-full bg-[#F4F4F5] flex items-center justify-center">
              <UserIcon className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.5} />
            </div>
            <span className="text-sm font-medium text-[#111827] hidden sm:block">Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
}