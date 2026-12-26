import { describe, it, expect } from "vitest";
import { login, logout, isAuthenticated, getCurrentUser } from "@/lib/auth";

describe("Authentication", () => {
  it("should reject invalid credentials", async () => {
    const result = await login("wrong@email.com", "wrongpassword");
    expect(result).toBeNull();
  });

  it("should accept valid admin credentials", async () => {
    const result = await login("admin@sepli.com", "admin123");
    expect(result).not.toBeNull();
    expect(result?.email).toBe("admin@sepli.com");
    expect(result?.role).toBe("admin");
  });

  it("should clear session on logout", () => {
    logout();
    expect(isAuthenticated()).toBe(false);
    expect(getCurrentUser()).toBeNull();
  });
});