"use client";

import { useState, useEffect } from "react";
import {
  isAuthenticated,
  getCurrentUser,
  login as authLogin,
  logout as authLogout,
  refreshSession,
} from "@/lib/auth";
import type { User } from "@/lib/auth";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      if (isAuthenticated()) {
        const currentUser = getCurrentUser();
        setUser(currentUser);
        // Refresh session on activity
        refreshSession();
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<User | null> => {
    setLoading(true);
    const result = await authLogin(email, password);
    if (result) {
      setUser(result);
    }
    setLoading(false);
    return result;
  };

  const logout = () => {
    authLogout();
    setUser(null);
  };

  return {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    logout,
  };
}