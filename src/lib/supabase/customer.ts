import { createSupabaseServerClient } from "./server";

// Server-side identity verification, independent of client-side route guards.
export async function getVerifiedCustomer() {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user || user.is_anonymous) return null;
    return { supabase, user };
  } catch {
    return null;
  }
}
