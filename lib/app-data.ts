import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

// Shared by the app shell and the active page so one navigation only resolves
// the signed-in person's space and profile list once per server render.
export const getConversationInfo = cache(async (userId: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("conversation_members")
    .select("conversation_id, last_read_at, muted")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();
  return data;
});

export const getProfiles = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, about, last_seen_at, show_last_seen, read_receipts");
  return (data ?? []) as Profile[];
});
