"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function RootPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const configured = localStorage.getItem("sepli_setup_complete");
      if (configured === "true") {
        router.replace("/dashboard");
      } else {
        router.replace("/setup");
      }
    }
    setChecking(false);
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg">
        <p className="text-muted-text">Loading...</p>
      </div>
    );
  }

  return null;
}
