"use client";

import { useState } from "react";
import { Plus, Search, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency, formatDate, getInitials } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { StatusBadge } from "@/components/shared/Badges";
import { DataTable } from "@/components/ui/DataTable";
import { members as initialMembers } from "@/mocks/members";
import type { Member } from "@/types";
import Link from "next/link";

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);

  // Add member form state
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formPhoto, setFormPhoto] = useState<string | null>(null);
  const [nameError, setNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [photoError, setPhotoError] = useState("");

  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.fullName.toLowerCase().includes(search.toLowerCase()) ||
      m.phone.includes(search) ||
      m.memberId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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

  const columns = [
    {
      header: "Member",
      accessorKey: "fullName",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium overflow-hidden">
            {row.original.photo ? (
              <img src={row.original.photo} alt="" className="w-full h-full object-cover" />
            ) : (
              getInitials(row.original.fullName)
            )}
          </div>
          <div>
            <p className="font-medium text-main-text">{row.original.fullName}</p>
            <p className="text-xs text-secondary-text">{row.original.memberId}</p>
          </div>
        </div>
      ),
    },
    { header: "Phone", accessorKey: "phone" },
    {
      header: "Total Savings",
      accessorKey: "totalSavings",
      cell: ({ row }: any) => (
        <span className="money-amount">{formatCurrency(row.original.totalSavings)}</span>
      ),
    },
    {
      header: "Outstanding Loan",
      accessorKey: "outstandingLoan",
      cell: ({ row }: any) => (
        <span className="money-amount">{formatCurrency(row.original.outstandingLoan)}</span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: any) => <StatusBadge status={row.original.status} />,
    },
    {
      header: "Date Joined",
      accessorKey: "dateJoined",
      cell: ({ row }: any) => formatDate(row.original.dateJoined),
    },
    {
      header: "Actions",
      id: "actions",
      cell: ({ row }: any) => (
        <div className="flex items-center gap-1">
          <Link href={`/members/${row.original.id}`}>
            <Button variant="ghost" size="sm">View</Button>
          </Link>
          <Button variant="ghost" size="sm">Edit</Button>
        </div>
      ),
    },
  ];

  return (
    <AppShell title="Members" description="Manage all group members.">
      <PageContainer>
        <div className="p-6 space-y-4">
          <PageHeader title="Members" description="Manage all group members.">
            <Button variant="primary" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" /> Add Member
            </Button>
          </PageHeader>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-secondary-text" />
              <input
                type="text"
                placeholder="Search by name, phone, or member ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-md border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          <DataTable
            columns={columns}
            data={filteredMembers}
            pageSize={10}
            searchPlaceholder="Search members..."
            emptyMessage="No members found. Add your first member to get started."
          />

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
                <label className="block text-sm font-medium text-main-text mb-1.5">
                  Profile Photo
                </label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center overflow-hidden border border-border">
                    {formPhoto ? (
                      <img src={formPhoto} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Users className="h-6 w-6 text-secondary-text" />
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="text-sm"
                    />
                    {formPhoto && (
                      <button
                        onClick={() => setFormPhoto(null)}
                        className="text-xs text-danger mt-1 hover:underline"
                      >
                        Remove photo
                      </button>
                    )}
                    {photoError && <p className="text-xs text-danger mt-1">{photoError}</p>}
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
        </div>
      </PageContainer>
    </AppShell>
  );
}