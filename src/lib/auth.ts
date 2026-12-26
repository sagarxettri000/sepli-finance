// Authentication utilities for Phase 04
// Production-ready authentication with password hashing

import bcrypt from "bcryptjs";

export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "member";
  photo?: string;
  createdAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
}

export interface Session {
  user: User;
  token: string;
  expiresAt: number;
}

export const AUTH_CONFIG = {
  secret: process.env.AUTH_SECRET || "dev-secret-change-me-in-production",
  url: process.env.AUTH_URL || "http://localhost:3000",
  sessionDuration: 24 * 60 * 60 * 1000, // 24 hours
  bcryptRounds: 10,
};

// In-memory user store (Phase 04 - preparing for database)
// In production, replace with Supabase/PostgreSQL user table
const users: Map<string, { user: User; passwordHash: string }> = new Map();

// Initialize with demo admin user
const demoPasswordHash = bcrypt.hashSync("admin123", AUTH_CONFIG.bcryptRounds);
users.set("admin@sepli.com", {
  user: {
    id: "admin-1",
    email: "admin@sepli.com",
    name: "System Administrator",
    role: "admin",
    createdAt: new Date().toISOString(),
  },
  passwordHash: demoPasswordHash,
});

// Check if user is authenticated
export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return getStoredSession() !== null;
}

// Get stored session
export function getStoredSession(): Session | null {
  if (typeof window === "undefined") return null;
  const sessionJson = localStorage.getItem("auth_session");
  if (!sessionJson) return null;
  try {
    const session = JSON.parse(sessionJson) as Session;
    if (session.expiresAt < Date.now()) {
      localStorage.removeItem("auth_session");
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

// Get current user
export function getCurrentUser(): User | null {
  const session = getStoredSession();
  return session ? session.user : null;
}

// Login function
export async function login(email: string, password: string): Promise<User | null> {
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    if (data.success && data.user && data.token) {
      const session: Session = {
        user: data.user,
        token: data.token,
        expiresAt: Date.now() + AUTH_CONFIG.sessionDuration,
      };
      if (typeof window !== "undefined") {
        localStorage.setItem("auth_session", JSON.stringify(session));
      }
      return data.user;
    }
    return null;
  } catch {
    return null;
  }
}

// Logout function
export function logout(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_session");
  }
}

// Verify password (for API route)
export function verifyPassword(email: string, password: string): User | null {
  const stored = users.get(email);
  if (!stored) return null;
  if (bcrypt.compareSync(password, stored.passwordHash)) {
    return stored.user;
  }
  return null;
}

// Create user (for API route)
export function createUser(email: string, name: string, password: string, role: "admin" | "member" = "member"): User {
  const passwordHash = bcrypt.hashSync(password, AUTH_CONFIG.bcryptRounds);
  const user: User = {
    id: `user-${Date.now()}`,
    email,
    name,
    role,
    createdAt: new Date().toISOString(),
  };
  users.set(email, { user, passwordHash });
  return user;
}

// Get user by email
export function getUserByEmail(email: string): User | null {
  const stored = users.get(email);
  return stored ? stored.user : null;
}

// Refresh session
export function refreshSession(): boolean {
  const session = getStoredSession();
  if (!session) return false;
  session.expiresAt = Date.now() + AUTH_CONFIG.sessionDuration;
  if (typeof window !== "undefined") {
    localStorage.setItem("auth_session", JSON.stringify(session));
  }
  return true;
}