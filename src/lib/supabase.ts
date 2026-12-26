// Supabase client for SEPLI FINANCE
// Connects to Supabase database using environment variables

import { createClient } from "@supabase/supabase-js";

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  serviceRoleKey?: string;
}

export function isSupabaseConfigured(): boolean {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getSupabaseClient() {
  if (!isSupabaseConfigured()) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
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
    // Execute operation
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