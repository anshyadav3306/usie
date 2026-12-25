import { redirect } from "next/navigation";
import ChatsShell from "@/components/ChatsShell";
import { getConversationInfo, getConversationProfiles } from "@/lib/app-data";
import { getUserId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Message } from "@/lib/types";

export default async function ChatsLayout({ children }: { children: React.ReactNode }) {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const mine = await getConversationInfo(userId);
  const profiles = mine ? await getConversationProfiles(mine.conversation_id) : [];
  const supabase = await createClient();
  const partner = profiles.find((p) => p.id !== userId) ?? null;

  let lastMessage: Message | null = null;
  let unread = 0;

  if (mine) {
    // Round trip 2: the latest message and the unread count, together.
    const [lastRes, countRes] = await Promise.all([
      supabase.from("messages").select("*").eq("conversation_id", mine.conversation_id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .eq("conversation_id", mine.conversation_id)
        .neq("sender_id", userId)
        .gt("created_at", mine.last_read_at),
    ]);
    lastMessage = lastRes.data as Message | null;
    unread = countRes.count ?? 0;
  }

  return (
    <ChatsShell meId={userId} conversationId={mine?.conversation_id ?? null} partner={partner} lastMessage={lastMessage} unread={unread}>
      {children}
    </ChatsShell>
  );
}
