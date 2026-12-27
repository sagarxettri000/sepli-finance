"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { Plus, Search, X, Download, MoreHorizontal, Users, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, getInitials } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { useFinance } from "@/lib/FinanceContext";
import { StatusBadge } from "@/components/shared/Badges";
import { BottomNav } from "@/components/layout/BottomNav";

type StatusFilter = "all" | "active" | "inactive";
const PAGE_SIZE = 8;

export default function MembersPage() {
  const finance = useFinance();
  const members = finance.members;
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const statusOptions = ['all', 'active', 'inactive'] as const;
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [isBottomSheetOpen, setIsBottomSheetOpen] = useState(false);

  // Add member form state
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formPhoto, setFormPhoto] = useState<string | null>(null);
  const [nameError, setNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Summary stats
  const totalMembers = finance.totalMembers;
  const activeMembers = finance.activeMembers;
  const totalSavings = finance.totalDeposits;
  const avgSavings = totalMembers > 0 ? Math.round(totalSavings / totalMembers) : 0;

  const statusCounts: Record<string, number> = {
    all: members.length,
    active: members.filter((m: any) => m.status === "active").length,
    inactive: members.filter((m: any) => m.status !== "active").length,
  };

  // Filtered & paginated
  const filteredMembers = useMemo(() => {
    return members.filter((m: any) => {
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
    } else if (members.some((m: any) => m.phone === formPhone)) {
      setPhoneError("This phone number is already registered.");
      valid = false;
    } else {
      setPhoneError("");
    }
    return valid;
  };

  const handleSaveMember = () => {
    if (!validateForm()) return;
    const newMember: any = {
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
    finance.addMember(newMember);
    setDialogOpen(false);
    setFormName("");
    setFormPhone("");
    setFormPhoto(null);
    setNameError("");
    setPhoneError("");
    setPhotoError("");
    setIsBottomSheetOpen(false);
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
    const rows = filteredMembers.map((m: any) => [
      m.memberId,
      m.fullName,
      m.phone,
      m.dateJoined,
      finance.getMemberTotalDeposits(m.id),
      finance.getMemberOutstandingLoan(m.id),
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
    finance.getMemberActiveLoans(memberId);

  const getMemberTransactions = (memberId: string) =>
    finance.getMemberTransactions(memberId).slice(0, 4);

  const toggleStatus = (memberId: string) => {
    const member = members.find((m: any) => m.id === memberId);
    if (member) {
      finance.updateMember(memberId, {
        status: member.status === "active" ? "inactive" : "active",
      });
    }
    setOpenMenuId(null);
  };

  // Open member detail drawer
  const openDrawer = (member: any) => {
    setSelectedMember(member);
    setDrawerOpen(true);
    setOpenMenuId(null);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setTimeout(() => setSelectedMember(null), 250);
  };

  // Summary cards
  const summaryCards = [
    { label: "TOTAL MEMBERS", value: totalMembers, isCurrency: false },
    { label: "ACTIVE MEMBERS", value: activeMembers, isCurrency: false },
    { label: "TOTAL SAVINGS", value: totalSavings, isCurrency: true },
    { label: "AVG. SAVINGS / MEMBER", value: avgSavings, isCurrency: true },
  ];

  return (
    <AppShell title="Members" description="Manage group members, share balances, and loan eligibility">
      <PageContainer>
        <BottomNav />
        <div className="pt-3 pb-24 space-y-3">
          {/* 2-Column Summary Grid (was 4-column on lg) */}
          <div className="grid grid-cols-2 gap-3">
            {summaryCards.map((card, i) => (
              <div
                key={card.label}
                className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-none hover:border-slate-300 transition-colors duration-150"
              >
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-medium mb-1.5">
                  {card.label}
                </p>
                <p className="text-lg font-bold tabular-nums text-slate-900">
                  {card.isCurrency ? formatCurrency(card.value) : card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Filter, Search & Action Toolbar with horizontal pill tabs */}
          <div className="flex flex-col sm:flex-row gap-3 mb-3">
            {/* Segmented status filter as pills */}
            <div className="inline-flex bg-slate-100 rounded-full p-1 gap-1">
              {['all', 'active', 'inactive'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setStatusFilter(tab);
                    setPage(1);
                  }}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150",
                    statusFilter === tab
                      ? "bg-white text-slate-900 border border-slate-300 shadow-none"
                      : "text-slate-600 hover:text-slate-800"
                  )}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)} ({statusCounts[tab]})
                </button>
              ))}
            </div>

            {/* Search input */}
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Search members by name, ID, or phone..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-300/50 transition-colors duration-150 hover:border-slate-300"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-slate-50"
                >
                  <X className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>

          {/* Add Member Button */}
          <div>
            <Button
              variant="primary"
              size="sm"
              className="bg-slate-900 text-white rounded-lg h-10 px-3 gap-1.5 active:scale-[0.98] transition-all duration-150"
              onClick={() => setIsBottomSheetOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              Add Member
            </Button>
          </div>

          {/* Members List - Row Cards instead of wide table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-none">
            {paginatedMembers.length === 0 ? (
              <div className="p-5 text-center text-slate-500 text-sm">
                No members found. Try adjusting your search or filters.
              </div>
            ) : (
              <div className="space-y-1 px-2 pb-1">
                {paginatedMembers.map((member: any, i) => {
                  const memberLoans = getMemberLoans(member.id);
                  const activeLoanCount = memberLoans.length;
                  const activeLoanBalance =
                    memberLoans.reduce(
                      (s: number, l: any) =>
                        s + (Number(l.outstandingPrincipal) || 0) + (Number(l.outstandingInterest) || 0),
                      0
                    );

      return (
        <div
          key={member.id}
          className="border-b border-slate-100 last:border-0 flex items-center justify-between py-2 px-2.5 hover:bg-slate-50 transition-colors duration-150 cursor-pointer"
          onClick={() => openDrawer(member)}
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-medium text-slate-600 overflow-hidden flex-shrink-0">
              {member.photo
                ? `<img src="${member.photo}" alt="" className="w-full h-full object-cover"/>`
                : getInitials(member.fullName)}
            </div>
            <div>
              <p className="font-medium text-slate-900 truncate">{member.fullName}</p>
              <p className="text-xs text-slate-500 tabular-nums">ID: {member.memberId}</p>
            </div>
          </div>

          <div className="text-right min-w-0">
            <p className="text-xs text-slate-500 tabular-nums">{member.phone}</p>
            <p className="text-xs text-slate-500 tabular-nums">{formatDate(member.dateJoined)}</p>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium",
                member.status === "active"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              )}
            >
              <span
                className={cn("w-1.5 h-1.5 rounded-full", member.status === "active" ? "bg-emerald-500" : "bg-slate-400")}
              />
              {member.status === "active" ? "Active" : "Inactive"}
            </span>
          </div>
        </div>
      );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Pagination */}
        {filteredMembers.length > 0 && (
          <div className="flex items-center justify-between px-2.5 py-2 border-t border-slate-100">
            <p className="text-xs text-slate-500 tabular-nums">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, filteredMembers.length)} of{" "}
              {filteredMembers.length} members
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1 rounded-md border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
              >
                <ChevronLeft className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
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
                      "w-6 h-6 rounded-md text-xs font-medium transition-colors duration-150",
                      currentPage === pageNum ? "bg-slate-900 text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1 rounded-md border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
              >
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}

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
                variants={{ hidden: { x: "100%" }, visible: { x: 0, transition: { duration: 0.25 } } }}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="fixed right-0 top-0 h-full w-full max-w-lg bg-white border-l border-slate-200 z-50 overflow-y-auto shadow-none"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                  <h3 className="text-lg font-semibold text-slate-900">Member Profile</h3>
                  <button onClick={closeDrawer} className="p-1 rounded-md hover:bg-slate-50 transition-colors duration-150">
                    <X className="h-4 w-4 text-slate-400" strokeWidth={1.5} />
                  </button>
                </div>

                <div className="p-4 space-y-4">
                  {/* Avatar + Name + ID + Status */}
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-[11px] font-medium text-slate-600 overflow-hidden flex-shrink-0">
                      {selectedMember.photo
                        ? `<img src="${selectedMember.photo}" alt="" className="w-full h-full object-cover"/>`
                        : getInitials(selectedMember.fullName)}
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-slate-900">{selectedMember.fullName}</p>
                      <p className="text-sm text-slate-500 tabular-nums">Member ID: {selectedMember.memberId}</p>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium mt-1",
                          selectedMember.status === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-500 border-slate-200"
                        )}
                      >
                        <span
                          className={cn("w-1.5 h-1.5 rounded-full", selectedMember.status === "active" ? "bg-emerald-500" : "bg-slate-400")}
                        />
                        {selectedMember.status === "active" ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  {/* Mini 2-column financial summary */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-100 rounded-lg border border-slate-200 p-2.5">
                      <p className="text-[9px] uppercase tracking-wider text-slate-500 font-medium mb-1">Total Deposits</p>
                      <p className="text-sm font-bold tabular-nums text-slate-900">
                        {formatCurrency(finance.getMemberTotalDeposits(selectedMember.id))}
                      </p>
                    </div>
                    <div className="bg-slate-100 rounded-lg border border-slate-200 p-2.5">
                      <p className="text-[9px] uppercase tracking-wider text-slate-500 font-medium mb-1">Outstanding Loan</p>
                      <p className="text-sm font-bold tabular-nums text-slate-900">
                        {formatCurrency(finance.getMemberOutstandingLoan(selectedMember.id))}
                      </p>
                    </div>
                  </div>

                  {/* Quick actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1 h-9.5 rounded-lg bg-slate-900 text-white active:scale-[0.98] transition-all duration-150"
                    >
                      Record Deposit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-9.5 rounded-lg border border-slate-200 bg-white text-slate-600 active:scale-[0.98] transition-all duration-150"
                    >
                      Issue Loan
                    </Button>
                  </div>

                  {/* Member details */}
                  <div className="space-y-3 text-sm">
                    <p className="text-slate-500 text-xs mb-0.5">Phone</p>
                    <p className="text-slate-900 tabular-nums">{selectedMember.phone}</p>
                    <p className="text-slate-500 text-xs mb-0.5">Date Joined</p>
                    <p className="text-slate-900 tabular-nums">{formatDate(selectedMember.dateJoined)}</p>
                    <p className="text-slate-500 text-xs mb-0.5">Total Savings</p>
                    <p className="text-slate-900 tabular-nums">
                      {formatCurrency(
                        finance.getMemberTotalDeposits(selectedMember.id) -
                          finance.getMemberWithdrawals(selectedMember.id).reduce(
                            (s: number, w: any) => s + (Number(w.amount) || 0),
                            0
                          )
                      )}
                    </p>
                    <p className="text-slate-500 text-xs mb-0.5">Total Withdrawals</p>
                    <p className="text-slate-900 tabular-nums">
                      {formatCurrency(
                        finance.getMemberWithdrawals(selectedMember.id).reduce(
                          (s: number, w: any) => s + (Number(w.amount) || 0),
                          0
                        )
                      )}
                    </p>
                    <p className="text-slate-500 text-xs mb-0.5">Active Loan</p>
                    <p className="text-slate-900 tabular-nums">
                      {formatCurrency(
                        finance.getMemberActiveLoans(selectedMember.id).reduce(
                          (s: number, l: any) =>
                            s + (Number(l.principalAmount) || 0),
                          0
                        )
                      )}
                    </p>
                    <p className="text-slate-500 text-xs mb-0.5">Total Repayments</p>
                    <p className="text-slate-900 tabular-nums">
                      {formatCurrency(
                        finance.getMemberTransactions(selectedMember.id).filter(
                          (t: any) => t.type === "loan_repayment"
                        ).reduce((s: number, t: any) => s + (Number(t.credit) || 0), 0)
                      )}
                    </p>
                  </div>

                  {/* Mini ledger */}
                  <div className="space-y-2">
                    {getMemberTransactions(selectedMember.id).length === 0 ? (
                      <p className="text-sm text-slate-400">No recent activity.</p>
                    ) : (
                      getMemberTransactions(selectedMember.id).map((t: any) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between py-1 border-t border-slate-100 last:border-0"
                        >
                          <p className="text-sm font-medium text-slate-900 truncate">{t.description}</p>
                          <p className="text-xs text-slate-400 tabular-nums">{t.date}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Add Member Bottom Sheet */}
        {isBottomSheetOpen && (
          <div
            className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 p-safe"
          >
            <div className="max-w-md mx-auto space-y-4 p-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Profile Photo</label>
                <div className="flex items-center gap-3">
                  <div
                    className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200"
                  >
                    {formPhoto ? (
                      <img
                        src={formPhoto}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Users className="h-6 w-6 text-slate-500" strokeWidth={1.5} />
                    )}
                  </div>
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="text-sm cursor-pointer"
                    />
                    {formPhoto && (
                      <button
                        onClick={() => setFormPhoto(null)}
                        className="text-xs text-emerald-600 mt-1 hover:underline"
                      >
                        Remove photo
                      </button>
                    )}
                    {photoError && <p className="text-xs text-emerald-600 mt-1">{photoError}</p>}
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

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setIsBottomSheetOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleSaveMember}>
                  Save Member
                </Button>
              </div>
            </div>
          </div>
        )}
      </PageContainer>
    </AppShell>
  );
}