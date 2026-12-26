"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function SetupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [appName, setAppName] = useState("SEPLI FINANCE");
  const [logoUrl, setLogoUrl] = useState("");
  const [permissions, setPermissions] = useState({
    storage: false,
    notifications: false,
    camera: false,
  });
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const configured = localStorage.getItem("sepli_setup_complete");
      if (configured === "true") {
        router.replace("/dashboard");
      }
    }
  }, [router]);

  const requestPermission = async (key: keyof typeof permissions) => {
    try {
      if (key === "notifications" && "Notification" in window) {
        const result = await Notification.requestPermission();
        setPermissions((p) => ({ ...p, [key]: result === "granted" }));
      } else if (key === "storage") {
        setPermissions((p) => ({ ...p, [key]: true }));
      } else if (key === "camera") {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          await navigator.mediaDevices.getUserMedia({ video: true });
          setPermissions((p) => ({ ...p, [key]: true }));
        }
      }
    } catch {
      setPermissions((p) => ({ ...p, [key]: false }));
    }
  };

  const finishSetup = () => {
    localStorage.setItem("sepli_app_name", appName);
    localStorage.setItem("sepli_logo_url", logoUrl);
    localStorage.setItem("sepli_permissions", JSON.stringify(permissions));
    localStorage.setItem("sepli_setup_complete", "true");
    setDone(true);
    setTimeout(() => router.replace("/dashboard"), 1500);
  };

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-main-text mb-2">Setup Complete!</h1>
          <p className="text-muted-text">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg px-4">
      <div className="w-full max-w-md bg-card-bg rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-main-text mb-6 text-center">
          Welcome to SEPLI FINANCE
        </h1>
        <p className="text-sm text-muted-text mb-6 text-center">
          First-time setup. Configure your app.
        </p>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-main-text mb-1">
                App Name
              </label>
              <Input
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="Enter app name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-main-text mb-1">
                Logo URL (optional)
              </label>
              <Input
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://example.com/logo.png"
              />
            </div>
            <Button onClick={() => setStep(2)} className="w-full">
              Next
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-main-text mb-2">
              Permissions
            </h2>
            <p className="text-sm text-muted-text mb-4">
              Grant permissions for the app to work properly.
            </p>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-main-text">Storage</p>
                  <p className="text-xs text-muted-text">Store data locally</p>
                </div>
                <Button
                  variant={permissions.storage ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => requestPermission("storage")}
                >
                  {permissions.storage ? "Granted" : "Allow"}
                </Button>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-main-text">Notifications</p>
                  <p className="text-xs text-muted-text">Send notifications</p>
                </div>
                <Button
                  variant={permissions.notifications ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => requestPermission("notifications")}
                >
                  {permissions.notifications ? "Granted" : "Allow"}
                </Button>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium text-main-text">Camera</p>
                  <p className="text-xs text-muted-text">Take photos</p>
                </div>
                <Button
                  variant={permissions.camera ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => requestPermission("camera")}
                >
                  {permissions.camera ? "Granted" : "Allow"}
                </Button>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">
                Back
              </Button>
              <Button onClick={finishSetup} className="flex-1">
                Finish Setup
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
