"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Upload, ArrowRight, ArrowLeft, Check, Bell, Camera, HardDrive, ExternalLink } from "lucide-react";

type PermStatus = "checking" | "granted" | "prompt" | "denied";

export default function SetupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [appName, setAppName] = useState("SEPLI FINANCE");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string>("");
  const [permStatus, setPermStatus] = useState<Record<string, PermStatus>>({
    storage: "granted", // App-scoped local vault; no OS prompt needed
    notifications: "checking",
    camera: "checking",
  });
  const [done, setDone] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const configured = localStorage.getItem("sepli_setup_complete");
      if (configured === "true") {
        router.replace("/dashboard");
      }
    }
  }, [router]);

  // Query real OS permission status on mount (Step 2)
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Notifications
    if ("Notification" in window) {
      const n = Notification.permission;
      setPermStatus((p) => ({
        ...p,
        notifications: n === "granted" ? "granted" : n === "denied" ? "denied" : "prompt",
      }));
    } else {
      setPermStatus((p) => ({ ...p, notifications: "denied" }));
    }

    // Camera via Permissions API
    if (navigator.permissions) {
      navigator.permissions
        .query({ name: "camera" as PermissionName })
        .then((result) => {
          const s = result.state === "granted" ? "granted" : result.state === "denied" ? "denied" : "prompt";
          setPermStatus((p) => ({ ...p, camera: s }));
          result.onchange = () => {
            const ns = result.state === "granted" ? "granted" : result.state === "denied" ? "denied" : "prompt";
            setPermStatus((p) => ({ ...p, camera: ns }));
          };
        })
        .catch(() => {
          setPermStatus((p) => ({ ...p, camera: "prompt" }));
        });
    } else {
      setPermStatus((p) => ({ ...p, camera: "prompt" }));
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const url = URL.createObjectURL(file);
      setLogoPreviewUrl(url);
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreviewUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const requestNotification = async () => {
    if (!("Notification" in window)) return;
    setPermStatus((p) => ({ ...p, notifications: "checking" }));
    try {
      const result = await Notification.requestPermission();
      setPermStatus((p) => ({
        ...p,
        notifications: result === "granted" ? "granted" : result === "denied" ? "denied" : "prompt",
      }));
    } catch {
      setPermStatus((p) => ({ ...p, notifications: "prompt" }));
    }
  };

  const requestCamera = async () => {
    setPermStatus((p) => ({ ...p, camera: "checking" }));
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((t) => t.stop());
      setPermStatus((p) => ({ ...p, camera: "granted" }));
    } catch {
      // Determine if permanently denied
      if (navigator.permissions) {
        try {
          const result = await navigator.permissions.query({ name: "camera" as PermissionName });
          setPermStatus((p) => ({
            ...p,
            camera: result.state === "denied" ? "denied" : "prompt",
          }));
        } catch {
          setPermStatus((p) => ({ ...p, camera: "prompt" }));
        }
      } else {
        setPermStatus((p) => ({ ...p, camera: "denied" }));
      }
    }
  };

  const openSystemSettings = () => {
    // Try Capacitor App plugin (if installed)
    const cap = (window as any).Capacitor;
    if (cap?.Plugins?.App?.openSettings) {
      cap.Plugins.App.openSettings();
      return;
    }
    // Android intent fallback for Capacitor WebView
    try {
      window.open(
        "intent:#Intent;action=android.settings.APPLICATION_DETAILS_SETTINGS;package=com.sepli.finance;scheme=package;end",
        "_system"
      );
    } catch {
      // Last resort: inform user
// Silently fail - user can manually open device settings
    }
  };

  const finishSetup = () => {
    localStorage.setItem("sepli_app_name", appName);
    localStorage.setItem("sepli_logo_url", logoPreviewUrl);
    localStorage.setItem("sepli_permissions", JSON.stringify(permStatus));
    localStorage.setItem("sepli_setup_complete", "true");
    setDone(true);
    setTimeout(() => router.replace("/dashboard"), 1500);
  };

  if (done) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Setup Complete!</h1>
          <p className="text-slate-500">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#F8FAFC] flex flex-col justify-between px-6 py-8">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-full px-3 py-1.5">
          <span className="text-xs font-medium text-slate-500">
            Step {step} of 2 • {step === 1 ? "Workspace Setup" : "Device Access"}
          </span>
        </div>
        <span className="text-xs font-medium text-slate-400">
          {step === 1 ? "Local & Encrypted" : "On-device only"}
        </span>
      </div>

      {/* Hero + Content */}
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full py-6">
        {step === 1 && (
          <>
            <div className="mb-8">
              <h1 className="text-2xl font-bold tracking-[-0.02em] text-slate-900 mb-2">
                Set up your group workspace
              </h1>
              <p className="text-sm text-slate-500 leading-relaxed">
                Customize how SEPLI FINANCE appears to your members.
              </p>
            </div>

            <div className="space-y-6">
              {/* App / Group Name Input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Group / App Name
                </label>
                <Input
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder="Enter app name"
                  className="h-12 px-4 rounded-xl bg-white border border-slate-200 text-slate-900 transition-all duration-150 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5"
                />
              </div>

              {/* Interactive Logo Uploader */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  App Logo
                </label>

                <div className="flex items-center gap-4">
                  <div
                    className={`w-20 h-20 rounded-2xl overflow-hidden border-2 border-dashed transition-colors ${
                      logoFile ? "border-slate-400 bg-white" : "border-slate-300 bg-white"
                    } flex items-center justify-center cursor-pointer`}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {logoFile && logoPreviewUrl ? (
                      <img src={logoPreviewUrl} alt="App logo" className="object-cover w-full h-full" />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-400">
                        <span className="text-lg font-bold tracking-tight">SF</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                    {!logoFile ? (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                          className="h-9 px-4 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                        >
                          <Upload className="w-4 h-4" />
                          Upload Logo
                        </Button>
                        <p className="text-xs text-slate-400">PNG, JPG, or SVG • Max 2MB</p>
                      </>
                    ) : (
                      <div className="flex items-center gap-3 text-sm">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-slate-600 hover:text-slate-900 font-medium"
                        >
                          Change
                        </button>
                        <button
                          type="button"
                          onClick={removeLogo}
                          className="text-slate-400 hover:text-slate-600 font-medium"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Live Brand Preview Strip */}
              {(logoFile || logoPreviewUrl) && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 bg-slate-100/60 px-2.5 py-1 rounded-md border border-slate-200 text-slate-600">
                    {logoPreviewUrl ? (
                      <img src={logoPreviewUrl} alt="" className="w-4 h-4 rounded object-cover" />
                    ) : (
                      <span className="w-4 h-4 rounded bg-slate-300 flex items-center justify-center text-[8px] font-bold text-white">
                        SF
                      </span>
                    )}
                    <span className="font-medium">{appName || "SEPLI FINANCE"}</span>
                  </span>
                  <span className="text-slate-400">— preview</span>
                </div>
              )}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="mb-8">
              <h1 className="text-2xl font-bold tracking-[-0.02em] text-slate-900 mb-2">
                Enable device permissions
              </h1>
              <p className="text-sm text-slate-500 leading-relaxed">
                SEPLI FINANCE uses local storage and optional alerts to keep your group ledger secure.
              </p>
            </div>

            <div className="space-y-3">
              {/* Local Storage / Vault */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <HardDrive className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 text-sm">Local Storage</p>
                    <p className="text-xs text-slate-500">Save encrypted group records offline</p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  Local Vault • Active
                </span>
              </div>

              {/* Notifications */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 text-sm">Notifications</p>
                    <p className="text-xs text-slate-500">Deposit reminders & loan approval alerts</p>
                  </div>
                </div>
                <div className="shrink-0">
                  {permStatus.notifications === "checking" && (
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                      Checking…
                    </span>
                  )}
                  {permStatus.notifications === "granted" && (
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Allowed
                    </span>
                  )}
                  {permStatus.notifications === "prompt" && (
                    <Button
                      onClick={requestNotification}
                      className="h-9 px-4 rounded-lg bg-[#0F172A] text-white text-xs font-medium"
                    >
                      Allow
                    </Button>
                  )}
                  {permStatus.notifications === "denied" && (
                    <Button
                      onClick={openSystemSettings}
                      className="h-9 px-4 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Open Settings
                    </Button>
                  )}
                </div>
              </div>

              {/* Camera */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 text-sm">Camera</p>
                    <p className="text-xs text-slate-500">Scan payment receipts & member IDs</p>
                  </div>
                </div>
                <div className="shrink-0">
                  {permStatus.camera === "checking" && (
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                      Checking…
                    </span>
                  )}
                  {permStatus.camera === "granted" && (
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Allowed
                    </span>
                  )}
                  {permStatus.camera === "prompt" && (
                    <Button
                      onClick={requestCamera}
                      className="h-9 px-4 rounded-lg bg-[#0F172A] text-white text-xs font-medium"
                    >
                      Allow
                    </Button>
                  )}
                  {permStatus.camera === "denied" && (
                    <Button
                      onClick={openSystemSettings}
                      className="h-9 px-4 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Open Settings
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom Action Dock */}
      <div className="max-w-md mx-auto w-full">
        {step === 1 ? (
          <Button
            onClick={() => setStep(2)}
            disabled={!appName.trim()}
            className="w-full h-12 rounded-xl bg-[#0F172A] text-white flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
            <ArrowRight className="w-4 h-4" />
          </Button>
        ) : (
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setStep(1)}
              className="flex-[0.35] h-12 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button
              onClick={finishSetup}
              className="flex-[0.65] h-12 rounded-xl bg-[#0F172A] text-white font-semibold flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              Finish Setup
              <Check className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}