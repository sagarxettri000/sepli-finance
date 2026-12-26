// Supabase client for SEPLI FINANCE
// Connects to Supabase database using Vercel environment variables

import { createClient } from "@supabase/supabase-js";

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  serviceRoleKey?: string;
}

export function isSupabaseConfigured(): boolean {
  // Try Vercel Marketplace variables first, then manual Supabase vars
  const url = process.env.SEPLLII_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SEPLLII_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return !!(url && key);
}

export function getSupabaseClient() {
  // Try Vercel Marketplace variables first
  const url = process.env.SEPLLII_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SEPLLII_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!url || !key) return null;
  
  try {
    return createClient(url, key);
  } catch {
    return null;
  }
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
    let result: any;
    switch (operation) {
      case "select":
        result = await client.from(table).select("*");
        break;
      case "insert":
        result = await client.from(table).insert(data || {});
        break;
      case "update":
        result = await client.from(table).update(data || {}).eq("id", (data as any)?.id || "");
        break;
      case "delete":
        result = await client.from(table).delete().eq("id", (data as any)?.id || "");
        break;
      default:
        result = await client.from(table).select("*");
    }
    return { data: result.data, error: result.error };
  } catch (error) {
    console.error("Supabase query error:", error);
    return { data: null, error };
  }
}