"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Search, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFinance } from "@/lib/FinanceContext";
import { formatNPR } from "@/lib/format";

interface Member {
  id: string;
  memberId: string;
  fullName: string;
  phone: string;
  status: string;
}

interface MemberSearchSelectProps {
  value: string;
  onChange: (value: string) => void;
  onlyActive?: boolean;
  onlyWithActiveLoans?: boolean;
  defaultMemberId?: string;
  error?: string;
  label?: string;
  placeholder?: string;
}

export function MemberSearchSelect({
  value,
  onChange,
  onlyActive = true,
  onlyWithActiveLoans = false,
  defaultMemberId,
  error,
  label,
  placeholder = "Search by name, ID, or phone...",
}: MemberSearchSelectProps) {
  const finance = useFinance();
  const members = finance.members;

  // Compute members list based on filters
  const filteredMembers = useMemo(() => {
    let list = members;
    if (onlyActive) {
      list = list.filter((m) => m.status === "active");
    }
    if (onlyWithActiveLoans) {
      list = list.filter((m) => {
        const activeLoans = finance.getMemberActiveLoans(m.id);
        return activeLoans.length > 0;
      });
    }
    return list;
  }, [members, onlyActive, onlyWithActiveLoans, finance]);

  // Find selected member
  const selectedMember = useMemo(
    () => filteredMembers.find((m) => String(m.id) === String(value)) || null,
    [filteredMembers, value]
  );

  // Search state
  const [searchText, setSearchText] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filtered options based on search text
  const options = useMemo(() => {
    if (!searchText.trim()) return filteredMembers;
    const q = searchText.toLowerCase().trim();
    return filteredMembers.filter(
      (m) =>
        m.fullName.toLowerCase().includes(q) ||
        m.memberId.toLowerCase().includes(q) ||
        m.phone.includes(q)
    );
  }, [filteredMembers, searchText]);

  // Reset highlighted index when options change
  useEffect(() => {
    setHighlightedIndex(0);
  }, [options]);

  // Set default member when provided
  useEffect(() => {
    if (defaultMemberId && !value) {
      onChange(defaultMemberId);
    }
  }, [defaultMemberId, value, onChange]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        setIsOpen(true);
        e.preventDefault();
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) => Math.min(prev + 1, options.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => Math.max(prev - 1, 0));
        break;
      case "Enter":
        e.preventDefault();
        if (options[highlightedIndex]) {
          onChange(options[highlightedIndex].id);
          setIsOpen(false);
          setSearchText("");
        }
        break;
      case "Escape":
        e.preventDefault();
        setIsOpen(false);
        break;
    }
  };

  // Handle clear
  const handleClear = () => {
    onChange("");
    setSearchText("");
    setIsOpen(false);
    inputRef.current?.focus();
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
    setIsOpen(true);
    if (!e.target.value.trim()) {
      onChange("");
    }
  };

  // Handle option click
  const handleOptionClick = (member: Member) => {
    onChange(member.id);
    setIsOpen(false);
    setSearchText("");
    inputRef.current?.focus();
  };

  // Display text
  const displayText = selectedMember
    ? selectedMember.fullName
    : searchText;

  return (
    <div className="w-full" ref={containerRef}>
      {label && (
        <label className="block text-sm font-medium text-main-text mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]"
          strokeWidth={1.5}
        />
        <input
          ref={inputRef}
          type="text"
          value={displayText}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={cn(
            "w-full pl-9 pr-9 py-2 text-sm rounded-lg border border-[#E4E4E7] bg-white focus:outline-none focus:ring-2 focus:ring-[#18181B] transition-colors duration-150 hover:border-[#D4D4D8]",
            error && "border-[#DC2626] focus:ring-[#DC2626]",
            selectedMember && "pr-16"
          )}
        />
        {selectedMember && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-[#F4F4F5] transition-colors"
            type="button"
          >
            <X className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.5} />
          </button>
        )}
        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-[#E4E4E7] rounded-lg max-h-64 overflow-y-auto shadow-none">
            {options.length === 0 ? (
              <div className="px-4 py-3 text-sm text-[#6B7280]">
                No members found.
              </div>
            ) : (
              options.map((m, i) => {
                const isActive = String(m.id) === String(value);
                const savings = finance.getMemberTotalDeposits(m.id) || 0;
                const activeLoan = finance.getMemberActiveLoans(m.id).length > 0;
                return (
                  <button
                    key={m.id}
                    onClick={() => handleOptionClick(m)}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-[#FAFAFA] transition-colors",
                      i === highlightedIndex && "bg-[#F4F4F5]",
                      isActive && "bg-[#F4F4F5]"
                    )}
                    type="button"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#F4F4F5] flex items-center justify-center text-xs font-medium text-[#6B7280] overflow-hidden flex-shrink-0">
                        {m.photo ? (
                          <img
                            src={m.photo}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          m.fullName
                            .split(" ")
                            .map((n: string) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)
                        )}
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-[#111827]">{m.fullName}</p>
                        <p className="text-xs text-[#6B7280]">
                          {m.memberId} · {m.phone}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      {activeLoan ? (
                        <span className="text-xs text-[#92400E] bg-[#FFFBEB] px-2 py-0.5 rounded-full">
                          Active Loan
                        </span>
                      ) : (
                        <span className="text-xs text-[#6B7280]">
                          {formatNPR(savings)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-[#DC2626] mt-1">{error}</p>}
    </div>
  );
}