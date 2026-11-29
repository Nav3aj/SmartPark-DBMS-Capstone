import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createPlaceholderClient, supabaseKey, supabaseUrl } from "./placeholder";

export function createClient() {
  const url = supabaseUrl;
  const key = supabaseKey;

  if (!url || !key) {
    // Not configured yet: fall back to a signed-out placeholder instead of crashing.
    return createPlaceholderClient() as SupabaseClient;
  }

  return createBrowserClient(url, key);
}
