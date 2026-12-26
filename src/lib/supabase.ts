// Supabase client for SEPLI FINANCE
// Connects to Supabase database using Vercel Marketplace environment variables

import { createClient } from "@supabase/supabase-js";

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  serviceRoleKey?: string;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.SEPLLII_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SEPLLII_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return !!(url && key);
}

export function getSupabaseClient() {
  const url = process.env.SEPLLII_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SEPLLII_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function querySupabase(
  table: string,
  operation: "select" | "insert" | "update" | "delete",
  data?: Record<string, unknown>,
  filters?: Record<string, unknown>
): Promise<{ data: unknown; error: unknown }> {
  const client = getSupabaseClient();
  if (!client) {
    console.warn("Supabase not configured. Using mock data.");
    return { data: null, error: "Not configured" };
  }

  try {
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Query timeout")), 5000);
    });

    let queryPromise: Promise<any>;
    switch (operation) {
      case "select":
        queryPromise = Promise.resolve(client.from(table).select("*"));
        break;
      case "insert":
        queryPromise = Promise.resolve(client.from(table).insert(data || {}));
        break;
      case "update":
        queryPromise = Promise.resolve(client.from(table).update(data || {}).eq("id", (data as any)?.id || ""));
        break;
      case "delete":
        queryPromise = Promise.resolve(client.from(table).delete().eq("id", (data as any)?.id || ""));
        break;
      default:
        queryPromise = Promise.resolve(client.from(table).select("*"));
    }

    const result = await Promise.race([queryPromise, timeoutPromise]);
    return { data: (result as any)?.data, error: (result as any)?.error };
  } catch (error) {
    console.error("Supabase query error:", error);
    return { data: null, error };
  }
}