"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppShell } from "@/components/layout/AppShell";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Input";
import { Card } from "@/components/ui/Dialog";
import { StatusBadge } from "@/components/shared/Badges";

const interestTypes = [
  { value: "simple_flat", label: "Simple / Flat Interest" },
  { value: "reducing_balance", label: "Reducing Balance Interest" },
  { value: "custom", label: "Custom Configuration" },
];

const repaymentFreqs = [
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "custom", label: "Custom" },
];

export default function SettingsPage() {
  const [appName, setAppName] = useState("SEPLI FINANCE");
  const [groupName, setGroupName] = useState("SEPLI Group");
  const [currency, setCurrency] = useState("NPR");
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");
  const [timezone, setTimezone] = useState("Asia/Kathmandu");
  const [language, setLanguage] = useState("en");
  const [adminName, setAdminName] = useState("System Administrator");
  const [adminEmail, setAdminEmail] = useState("admin@sepli.com");
  const [defaultInterestRate, setDefaultInterestRate] = useState("12");
  const [defaultInterestType, setDefaultInterestType] = useState("simple_flat");
  const [defaultLoanDuration, setDefaultLoanDuration] = useState("6");
  const [defaultRepaymentFreq, setDefaultRepaymentFreq] = useState("monthly");
  const [latePaymentPolicy, setLatePaymentPolicy] = useState("No penalty for first 7 days");

  const handleSave = () => {
    alert("Settings saved (frontend demonstration only).");
  };

  return (
    <AppShell title="Settings" description="Application configuration.">
      <PageContainer>
        <div className="p-6 space-y-6">
          <PageHeader title="Settings" description="Application configuration.">
            <Button variant="primary" onClick={handleSave}>
              <Save className="h-4 w-4" /> Save Settings
            </Button>
          </PageHeader>

          {/* General Settings */}
          <Card>
            <h3 className="text-base font-semibold text-main-text mb-4">General Settings</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Application Name" value={appName} onChange={(e) => setAppName(e.target.value)} />
              <Input label="Group Name" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
              <Select
                label="Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                options={[
                  { value: "NPR", label: "NPR — Nepalese Rupee" },
                  { value: "USD", label: "USD — US Dollar" },
                  { value: "INR", label: "INR — Indian Rupee" },
                ]}
              />
              <Select
                label="Date Format"
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
                options={[
                  { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
                  { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
                  { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
                ]}
              />
              <Select
                label="Timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                options={[
                  { value: "Asia/Kathmandu", label: "Asia/Kathmandu" },
                  { value: "UTC", label: "UTC" },
                ]}
              />
              <Select
                label="Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                options={[
                  { value: "en", label: "English" },
                  { value: "ne", label: "Nepali" },
                ]}
              />
            </div>
          </Card>

          {/* Administrator Profile */}
          <Card>
            <h3 className="text-base font-semibold text-main-text mb-4">Administrator Profile</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Name" value={adminName} onChange={(e) => setAdminName(e.target.value)} />
              <Input label="Email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} />
            </div>
            <div className="mt-4">
              <Button variant="outline" size="sm">Change Password</Button>
            </div>
          </Card>

          {/* Financial Preferences */}
          <Card>
            <h3 className="text-base font-semibold text-main-text mb-4">Financial Preferences</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Default Interest Rate (%)"
                type="number"
                value={defaultInterestRate}
                onChange={(e) => setDefaultInterestRate(e.target.value)}
              />
              <Select
                label="Default Interest Type"
                value={defaultInterestType}
                onChange={(e) => setDefaultInterestType(e.target.value)}
                options={interestTypes}
              />
              <Input
                label="Default Loan Duration (months)"
                type="number"
                value={defaultLoanDuration}
                onChange={(e) => setDefaultLoanDuration(e.target.value)}
              />
              <Select
                label="Default Repayment Frequency"
                value={defaultRepaymentFreq}
                onChange={(e) => setDefaultRepaymentFreq(e.target.value)}
                options={repaymentFreqs}
              />
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-main-text mb-1.5">Late Payment Policy</label>
                <textarea
                  value={latePaymentPolicy}
                  onChange={(e) => setLatePaymentPolicy(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-border bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={2}
                />
              </div>
            </div>
            <p className="text-xs text-secondary-text mt-3">
              These settings must not silently change existing loans.
            </p>
          </Card>

          {/* Backup Interface */}
          <Card>
            <h3 className="text-base font-semibold text-main-text mb-4">Backup Management</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-main-text">Last Backup</p>
                  <p className="text-xs text-secondary-text">2025-12-20 10:30 AM</p>
                </div>
                <StatusBadge status="completed" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-main-text">Backup Status</p>
                  <p className="text-xs text-secondary-text">All systems operational</p>
                </div>
                <StatusBadge status="active" />
              </div>
              <Button variant="outline" size="sm">Manual Backup</Button>
            </div>
          </Card>

          {/* Security */}
          <Card>
            <h3 className="text-base font-semibold text-main-text mb-4">Security</h3>
            <div className="space-y-3">
              <Button variant="outline" size="sm">Change Password</Button>
              <Button variant="outline" size="sm">Session Management</Button>
              <Button variant="outline" size="sm">Login History</Button>
            </div>
          </Card>
        </div>
      </PageContainer>
    </AppShell>
  );
}
