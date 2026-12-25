import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

// Shared by the app shell and the active page so one navigation only resolves
// the signed-in person's space and profile list once per server render.
export const getConversationInfo = cache(async (userId: string) => {
  const supabase = await createClient();
  const { data: memberships } = await supabase
    .from("conversation_members")
    .select("conversation_id, last_read_at, muted, joined_at")
    .eq("user_id", userId)
    .order("joined_at", { ascending: false });
  if (!memberships?.length) return null;

  const { data: members } = await supabase
    .from("conversation_members")
    .select("conversation_id, user_id")
    .in("conversation_id", memberships.map((membership) => membership.conversation_id));
  const memberCounts = new Map<string, number>();
  for (const member of members ?? []) {
    memberCounts.set(member.conversation_id, (memberCounts.get(member.conversation_id) ?? 0) + 1);
  }

  // Old sign-ups can leave one-person conversations behind. Use a shared room only.
  return memberships.find((membership) => (memberCounts.get(membership.conversation_id) ?? 0) > 1) ?? null;
});

export const getProfiles = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, about, last_seen_at, show_last_seen, read_receipts");
  return (data ?? []) as Profile[];
});

export const getConversationProfiles = cache(async (conversationId: string) => {
  const supabase = await createClient();
  const { data: members } = await supabase
    .from("conversation_members")
    .select("user_id")
    .eq("conversation_id", conversationId);
  const ids = (members ?? []).map((member) => member.user_id);
  if (!ids.length) return [] as Profile[];
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, about, last_seen_at, show_last_seen, read_receipts")
    .in("id", ids);
  return (data ?? []) as Profile[];
});
