import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createPlaceholderClient, supabaseKey, supabaseUrl } from "./placeholder";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();
  const url = supabaseUrl;
  const key = supabaseKey;

  if (!url || !key) {
    // Not configured yet: fall back to a signed-out placeholder instead of crashing.
    return createPlaceholderClient() as SupabaseClient;
  }

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Components cannot write cookies. Middleware/proxy refreshes sessions.
        }
      },
    },
  });
}
