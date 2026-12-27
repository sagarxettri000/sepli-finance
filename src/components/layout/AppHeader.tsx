"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Search, User as UserIcon, Menu } from "lucide-react";
import { NotificationBell } from "@/components/ui/NotificationBell";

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

  return (
    <header
      className="sticky top-0 z-30 bg-[#F8FAFC]/90 backdrop-blur-md border-b border-slate-200/70 h-14 px-3.5 flex items-center justify-between"
    >
      <div className="flex items-center gap-2">
        <button
          aria-label="Open sidebar"
          className="md:hidden p-1 rounded-md hover:bg-[#F4F4F5]"
          onClick={() => window.dispatchEvent(new Event("sidebar:toggle"))}
        >
          <Menu className="h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
        </button>
        <div>
          <h1 className="text-base font-semibold truncate text-[111827]">{title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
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
              className="pl-9 pr-3 py-1.5 text-sm rounded-lg border border-[#E4E4E7] focus:outline-none focus:ring-2 focus:ring-[#18181B] transition-colors duration-150 hover:border-[#D4D4D8]"
            />
          </div>
        )}

        <NotificationBell />

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E4E4E7] text-xs text-[#6B7280] tabular-nums">
          <div className="w-6 h-6 rounded-full bg-[#F4F4F5] flex items-center justify-center">
            <UserIcon className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.5} />
          </div>
          <span className="hidden sm:block">Admin</span>
        </div>
      </div>
    </header>
  );
}