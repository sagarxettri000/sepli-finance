"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  X,
  Download,
  MoreHorizontal,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, getInitials } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { members as initialMembers } from "@/mocks/members";
import { loans } from "@/mocks/loans";
import { transactions } from "@/mocks/transactions";
import type { Member } from "@/types";

type StatusFilter = "all" | "active" | "inactive";

const PAGE_SIZE = 10;

const rowVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, delay: i * 0.02 },
  }),
};

const drawerVariants = {
  hidden: { x: "100%" },
  visible: { x: 0, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } },
  exit: { x: "100%", transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } },
};

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  // Add member form state
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formPhoto, setFormPhoto] = useState<string | null>(null);
  const [nameError, setNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [photoError, setPhotoError] = useState("");

  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const matchesSearch =
        m.fullName.toLowerCase().includes(search.toLowerCase()) ||
        m.phone.includes(search) ||
        m.memberId.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && m.status === "active") ||
        (statusFilter === "inactive" && m.status !== "active");
      return matchesSearch && matchesStatus;
    });
  }, [members, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedMembers = filteredMembers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // Summary stats
  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.status === "active").length;
  const totalSavings = members.reduce((s, m) => s + m.totalDeposits, 0);
  const avgSavings = totalMembers > 0 ? Math.round(totalSavings / totalMembers) : 0;

  const statusCounts = {
    all: members.length,
    active: members.filter((m) => m.status === "active").length,
    inactive: members.filter((m) => m.status !== "active").length,
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please upload an image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError("Image must be smaller than 2MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setFormPhoto(ev.target?.result as string);
      setPhotoError("");
    };
    reader.readAsDataURL(file);
  };

  const validateForm = () => {
    let valid = true;
    if (!formName.trim()) {
      setNameError("Full name is required.");
      valid = false;
    } else {
      setNameError("");
    }
    if (!formPhone.trim()) {
      setPhoneError("Phone number is required.");
      valid = false;
    } else if (!/^9[78]\d{8}$/.test(formPhone.replace(/\D/g, ""))) {
      setPhoneError("Enter a valid Nepal phone number (e.g. 9841234567).");
      valid = false;
    } else if (members.some((m) => m.phone === formPhone)) {
      setPhoneError("This phone number is already registered.");
      valid = false;
    } else {
      setPhoneError("");
    }
    return valid;
  };

  const handleSaveMember = () => {
    if (!validateForm()) return;
    const newMember: Member = {
      id: `member-${members.length + 1}`,
      memberId: `M${String(members.length + 1).padStart(4, "0")}`,
      fullName: formName.trim(),
      phone: formPhone,
      photo: formPhoto || undefined,
      status: "active",
      dateJoined: new Date().toISOString().split("T")[0],
      totalSavings: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      activeLoan: 0,
      outstandingLoan: 0,
      totalRepayments: 0,
    };
    setMembers((prev) => [newMember, ...prev]);
    setDialogOpen(false);
    setFormName("");
    setFormPhone("");
    setFormPhoto(null);
    setNameError("");
    setPhoneError("");
    setPhotoError("");
  };

  const handleExportCSV = () => {
    const headers = [
      "Member ID",
      "Full Name",
      "Phone",
      "Joined Date",
      "Total Deposits",
      "Active Loan Balance",
      "Status",
    ];
    const rows = filteredMembers.map((m) => [
      m.memberId,
      m.fullName,
      m.phone,
      m.dateJoined,
      m.totalDeposits,
      m.outstandingLoan,
      m.status,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "members.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const getMemberLoans = (memberId: string) =>
    loans.filter((l) => l.memberId === memberId && l.status === "active");

  const getMemberTransactions = (memberId: string) =>
    transactions
      .filter((t) => t.memberId === memberId)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 8);

  const openDrawer = (member: Member) => {
    setSelectedMember(member);
    setDrawerOpen(true);
    setOpenMenuId(null);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setTimeout(() => setSelectedMember(null), 250);
  };

  const toggleStatus = (memberId: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, status: m.status === "active" ? "inactive" : "active" }
          : m
      )
    );
    setOpenMenuId(null);
  };

  const summaryCards = [
    { label: "TOTAL MEMBERS", value: totalMembers, isCurrency: false },
    { label: "ACTIVE MEMBERS", value: activeMembers, isCurrency: false },
    { label: "TOTAL MEMBER SAVINGS", value: totalSavings, isCurrency: true },
    { label: "AVG. SAVINGS / MEMBER", value: avgSavings, isCurrency: true },
  ];

  return (
    <AppShell title="Members" description="Manage group members, share balances, and loan eligibility.">
      <PageContainer>
        <div className="p-6 space-y-6 bg-[#FAFAFA]">
          {/* 4-Column Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {summaryCards.map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: i * 0.03 }}
                className="bg-white rounded-lg border border-[#E4E4E7] p-5 hover:border-[#D4D4D8] transition-colors duration-150 shadow-none"
              >
                <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                  {card.label}
                </p>
                <p className="text-2xl font-bold tabular-nums text-[#111827]">
                  {card.isCurrency ? formatCurrency(card.value) : card.value}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Filter, Search & Action Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Left: Segmented tabs + Search */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
              {/* Segmented status filter */}
              <div className="inline-flex items-center bg-[#F4F4F5] rounded-lg p-1 gap-1">
                {(["all", "active", "inactive"] as StatusFilter[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => {
                      setStatusFilter(tab);
                      setPage(1);
                    }}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150",
                      statusFilter === tab
                        ? "bg-white text-[#111827] border border-[#E4E4E7] shadow-none"
                        : "text-[#6B7280] hover:text-[#111827]"
                    )}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)} ({statusCounts[tab]})
                  </button>
                ))}
              </div>

              {/* Search input */}
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Search members by name, ID, or phone..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-[#E4E4E7] bg-white focus:outline-none focus:ring-2 focus:ring-[#18181B] transition-colors duration-150 hover:border-[#D4D4D8]"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-[#F4F4F5]"
                  >
                    <X className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.5} />
                  </button>
                )}
              </div>
            </div>

            {/* Right: Export CSV + Add Member */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="bg-white border-[#E4E4E7] text-[#111827] rounded-lg hover:bg-[#F4F4F5] active:scale-[0.98] transition-all duration-150"
                onClick={handleExportCSV}
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                Export CSV
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="bg-[#18181B] text-white rounded-lg active:scale-[0.98] transition-all duration-150"
                onClick={() => setDialogOpen(true)}
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                Add Member
              </Button>
            </div>
          </div>

          {/* Members Data Table */}
          <div className="bg-white rounded-lg border border-[#E4E4E7] shadow-none overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#FAFAFA] border-b border-[#E4E4E7]">
                  <tr>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Member
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Contact
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Joined Date
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Total Deposits
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Active Loans
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] uppercase tracking-wider font-medium text-[#6B7280]">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F5]">
                  {paginatedMembers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center text-[#6B7280] text-sm">
                        No members found. Try adjusting your search or filters.
                      </td>
                    </tr>
                  ) : (
                    paginatedMembers.map((member, i) => {
                      const memberLoans = getMemberLoans(member.id);
                      const activeLoanCount = memberLoans.length;
                      const activeLoanBalance = memberLoans.reduce(
                        (s, l) => s + l.outstandingPrincipal + l.outstandingInterest,
                        0
                      );
                      return (
                        <motion.tr
                          key={member.id}
                          custom={i}
                          initial="hidden"
                          animate="visible"
                          variants={rowVariants}
                          className="hover:bg-[#FAFAFA] transition-colors duration-120 cursor-pointer"
                          onClick={() => openDrawer(member)}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#F4F4F5] flex items-center justify-center text-xs font-medium text-[#6B7280] overflow-hidden flex-shrink-0">
                                {member.photo ? (
                                  <img src={member.photo} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  getInitials(member.fullName)
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-[#111827]">{member.fullName}</p>
                                <p className="text-xs text-[#6B7280] tabular-nums">Member ID: {member.memberId}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[#111827] tabular-nums">{member.phone}</td>
                          <td className="px-4 py-3 text-[#111827] tabular-nums">{formatDate(member.dateJoined)}</td>
                          <td className="px-4 py-3 font-medium text-[#111827] tabular-nums">
                            {formatCurrency(member.totalDeposits)}
                          </td>
                          <td className="px-4 py-3">
                            {activeLoanCount > 0 ? (
                              <span className="text-[#111827] tabular-nums">
                                {activeLoanCount} active loan{activeLoanCount > 1 ? "s" : ""} ({formatCurrency(activeLoanBalance)})
                              </span>
                            ) : (
                              <span className="text-[#6B7280]">None</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium",
                                member.status === "active"
                                  ? "bg-[#ECFDF5] text-[#059669]"
                                  : "bg-[#F4F4F5] text-[#6B7280]"
                              )}
                            >
                              <span
                                className={cn(
                                  "w-1.5 h-1.5 rounded-full",
                                  member.status === "active" ? "bg-[#10B981]" : "bg-[#9CA3AF]"
                                )}
                              />
                              {member.status === "active" ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="relative">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenMenuId(openMenuId === member.id ? null : member.id);
                                }}
                                className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150"
                              >
                                <MoreHorizontal className="h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
                              </button>
                              {openMenuId === member.id && (
                                <div className="absolute right-0 top-8 z-10 bg-white border border-[#E4E4E7] rounded-lg shadow-none py-1 min-w-[160px]">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openDrawer(member);
                                    }}
                                    className="w-full text-left px-3 py-2 text-sm text-[#111827] hover:bg-[#FAFAFA] transition-colors duration-150"
                                  >
                                    View Profile
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full text-left px-3 py-2 text-sm text-[#111827] hover:bg-[#FAFAFA] transition-colors duration-150"
                                  >
                                    Record Deposit
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenMenuId(null);
                                    }}
                                    className="w-full text-left px-3 py-2 text-sm text-[#111827] hover:bg-[#FAFAFA] transition-colors duration-150"
                                  >
                                    Create Loan
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleStatus(member.id);
                                    }}
                                    className="w-full text-left px-3 py-2 text-sm text-[#111827] hover:bg-[#FAFAFA] transition-colors duration-150"
                                  >
                                    Toggle Status
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {filteredMembers.length > 0 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-[#E4E4E7]">
                <p className="text-xs text-[#6B7280] tabular-nums">
                  Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                  {Math.min(currentPage * PAGE_SIZE, filteredMembers.length)} of{" "}
                  {filteredMembers.length} members
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-md border border-[#E4E4E7] hover:bg-[#F4F4F5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
                  >
                    <ChevronLeft className="h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={cn(
                          "w-8 h-8 rounded-md text-xs font-medium transition-colors duration-150",
                          currentPage === pageNum
                            ? "bg-[#18181B] text-white"
                            : "border border-[#E4E4E7] text-[#111827] hover:bg-[#F4F4F5]"
                        )}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-md border border-[#E4E4E7] hover:bg-[#F4F4F5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
                  >
                    <ChevronRight className="h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Slide-Over Member Detail Drawer */}
        <AnimatePresence>
          {drawerOpen && selectedMember && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-40 bg-black/20"
                onClick={closeDrawer}
              />
              <motion.div
                variants={drawerVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="fixed right-0 top-0 h-full w-full max-w-lg bg-white border-l border-[#E4E4E7] z-50 overflow-y-auto shadow-none"
              >
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E4E7]">
                  <h3 className="text-lg font-semibold text-[#111827]">Member Profile</h3>
                  <button
                    onClick={closeDrawer}
                    className="p-1 rounded-md hover:bg-[#F4F4F5] transition-colors duration-150"
                  >
                    <X className="h-4 w-4 text-[#6B7280]" strokeWidth={1.5} />
                  </button>
                </div>

                <div className="p-5 space-y-6">
                  {/* Header: Avatar + Name + ID + Status */}
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-[#F4F4F5] flex items-center justify-center text-lg font-medium text-[#6B7280] overflow-hidden flex-shrink-0">
                      {selectedMember.photo ? (
                        <img src={selectedMember.photo} alt="" className="w-full h-full object-cover" />
                      ) : (
                        getInitials(selectedMember.fullName)
                      )}
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-[#111827]">{selectedMember.fullName}</p>
                      <p className="text-sm text-[#6B7280] tabular-nums">Member ID: {selectedMember.memberId}</p>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium mt-1",
                          selectedMember.status === "active"
                            ? "bg-[#ECFDF5] text-[#059669]"
                            : "bg-[#F4F4F5] text-[#6B7280]"
                        )}
                      >
                        <span
                          className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            selectedMember.status === "active" ? "bg-[#10B981]" : "bg-[#9CA3AF]"
                          )}
                        />
                        {selectedMember.status === "active" ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  {/* Mini 2-column financial summary */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#FAFAFA] rounded-lg border border-[#E4E4E7] p-4">
                      <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                        Total Deposits
                      </p>
                      <p className="text-lg font-bold tabular-nums text-[#111827]">
                        {formatCurrency(selectedMember.totalDeposits)}
                      </p>
                    </div>
                    <div className="bg-[#FAFAFA] rounded-lg border border-[#E4E4E7] p-4">
                      <p className="text-[11px] uppercase tracking-wider text-[#6B7280] font-medium mb-1">
                        Outstanding Loan
                      </p>
                      <p className="text-lg font-bold tabular-nums text-[#111827]">
                        {formatCurrency(selectedMember.outstandingLoan)}
                      </p>
                    </div>
                  </div>

                  {/* Quick member actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="bg-[#18181B] text-white rounded-lg active:scale-[0.98] transition-all duration-150 flex-1"
                    >
                      Record Deposit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="bg-white border-[#E4E4E7] text-[#111827] rounded-lg hover:bg-[#F4F4F5] active:scale-[0.98] transition-all duration-150 flex-1"
                    >
                      Issue Loan
                    </Button>
                  </div>

                  {/* Member details */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-[#111827]">Member Details</h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-[#6B7280] text-xs mb-0.5">Phone</p>
                        <p className="text-[#111827] tabular-nums">{selectedMember.phone}</p>
                      </div>
                      <div>
                        <p className="text-[#6B7280] text-xs mb-0.5">Date Joined</p>
                        <p className="text-[#111827] tabular-nums">{formatDate(selectedMember.dateJoined)}</p>
                      </div>
                      <div>
                        <p className="text-[#6B7280] text-xs mb-0.5">Total Savings</p>
                        <p className="text-[#111827] tabular-nums">{formatCurrency(selectedMember.totalSavings)}</p>
                      </div>
                      <div>
                        <p className="text-[#6B7280] text-xs mb-0.5">Total Withdrawals</p>
                        <p className="text-[#111827] tabular-nums">{formatCurrency(selectedMember.totalWithdrawals)}</p>
                      </div>
                      <div>
                        <p className="text-[#6B7280] text-xs mb-0.5">Active Loan</p>
                        <p className="text-[#111827] tabular-nums">{formatCurrency(selectedMember.activeLoan)}</p>
                      </div>
                      <div>
                        <p className="text-[#6B7280] text-xs mb-0.5">Total Repayments</p>
                        <p className="text-[#111827] tabular-nums">{formatCurrency(selectedMember.totalRepayments)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Mini-ledger */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-[#111827]">Recent Activity</h4>
                    <div className="space-y-2">
                      {getMemberTransactions(selectedMember.id).length === 0 ? (
                        <p className="text-sm text-[#6B7280]">No recent activity.</p>
                      ) : (
                        getMemberTransactions(selectedMember.id).map((t) => (
                          <div
                            key={t.id}
                            className="flex items-center justify-between py-2 border-b border-[#F4F4F5] last:border-0"
                          >
                            <div>
                              <p className="text-sm font-medium text-[#111827]">{t.description}</p>
                              <p className="text-xs text-[#6B7280] tabular-nums">{t.date}</p>
                            </div>
                            <p
                              className={cn(
                                "text-sm font-medium tabular-nums",
                                t.credit > 0 ? "text-[#059669]" : "text-[#DC2626]"
                              )}
                            >
                              {t.credit > 0
                                ? `+${formatCurrency(t.credit)}`
                                : `-${formatCurrency(t.debit)}`}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Add Member Dialog */}
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Add New Member"
          description="Enter the member details below."
          footer={
            <>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSaveMember}>
                Save Member
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-1.5">
                Profile Photo
              </label>
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-[#F4F4F5] flex items-center justify-center overflow-hidden border border-[#E4E4E7]">
                  {formPhoto ? (
                    <img src={formPhoto} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <Users className="h-6 w-6 text-[#6B7280]" strokeWidth={1.5} />
                  )}
                </div>
                <div className="flex-1">
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-sm" />
                  {formPhoto && (
                    <button
                      onClick={() => setFormPhoto(null)}
                      className="text-xs text-[#DC2626] mt-1 hover:underline"
                    >
                      Remove photo
                    </button>
                  )}
                  {photoError && <p className="text-xs text-[#DC2626] mt-1">{photoError}</p>}
                </div>
              </div>
            </div>

            <Input
              label="Full Name *"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Enter full name"
              error={nameError}
            />

            <Input
              label="Phone Number *"
              value={formPhone}
              onChange={(e) => setFormPhone(e.target.value)}
              placeholder="9841234567"
              error={phoneError}
            />
          </div>
        </Dialog>
      </PageContainer>
    </AppShell>
  );
}