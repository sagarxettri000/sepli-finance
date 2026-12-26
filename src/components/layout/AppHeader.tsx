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

  return (
    <header className="border-b border-border bg-white">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <button
            aria-label="Open sidebar"
            className="md:hidden p-1 rounded-md hover:bg-border"
            onClick={() => window.dispatchEvent(new Event("sidebar:toggle"))}
          >
            <Menu className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-main-text">{title}</h1>
            {description && (
              <p className="text-sm text-secondary-text">{description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onSearch && (
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-text h-4 w-4" />
              <input
                type="text"
                placeholder="Search..."
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  onSearch(e.target.value);
                }}
                className="pl-9 pr-3 py-1.5 text-sm rounded-md border border-border focus:outline-none focus:ring-2 focus:ring-primary w-48"
              />
            </div>
          )}

          <button
            aria-label="Notifications"
            className="relative p-1 rounded-md hover:bg-border"
          >
            <Bell className="h-4 w-4 text-secondary-text" />
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-danger" />
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <UserIcon className="h-4 w-4 text-secondary-text" />
            </div>
            <span className="text-sm font-medium text-main-text hidden sm:block">Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
}