// Placeholder Supabase client used only when NEXT_PUBLIC_SUPABASE_URL and
// NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are not set. It lets the site render
// (as a signed-out guest with no data) instead of crashing with a 500.
// Once both variables are set, the real Supabase client is used automatically.

export const SUPABASE_NOT_CONFIGURED_MESSAGE =
  "Supabase is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, then redeploy.";

// Public project URL (not a secret). NEXT_PUBLIC_SUPABASE_URL overrides it when set.
const DEFAULT_SUPABASE_URL = "https://mqngjwfsnxdpjdnueelk.supabase.co";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseKey);
}

const notConfiguredError = { message: SUPABASE_NOT_CONFIGURED_MESSAGE, name: "SupabaseNotConfigured", status: 503 };

// Chainable query builder: every method returns itself, and awaiting it
// resolves to an empty result with an error.
function emptyQuery(): any {
  const result = { data: null, count: 0, error: notConfiguredError, status: 503, statusText: "Not configured" };
  const proxy: any = new Proxy(function () {}, {
    get(_target, prop) {
      if (prop === "then") return (resolve: any, reject: any) => Promise.resolve(result).then(resolve, reject);
      return () => proxy;
    },
    apply() {
      return proxy;
    },
  });
  return proxy;
}

export function createPlaceholderClient(): any {
  const signedOut = async () => ({ data: { user: null, session: null }, error: null });
  const failed = async () => ({ data: { user: null, session: null }, error: notConfiguredError });
  return {
    auth: {
      getUser: signedOut,
      getSession: signedOut,
      signOut: async () => ({ error: null }),
      signInWithPassword: failed,
      signUp: failed,
      exchangeCodeForSession: failed,
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: () => emptyQuery(),
    rpc: () => emptyQuery(),
  };
}

// Turns low-level network failures (e.g. "fetch failed") into a readable message.
export function friendlyAuthError(message: string) {
  if (/fetch failed|failed to fetch|ENOTFOUND|network/i.test(message)) {
    return `Could not reach Supabase at ${supabaseUrl}. Check that the project exists and is not paused, and that NEXT_PUBLIC_SUPABASE_URL is correct.`;
  }
  return message;
}
