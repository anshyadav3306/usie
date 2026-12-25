import { redirect } from "next/navigation";
import SearchView from "@/components/SearchView";
import { getConversationInfo, getConversationProfiles } from "@/lib/app-data";
import { getUserId } from "@/lib/auth";

export default async function SearchPage() {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const mine = await getConversationInfo(userId);
  const profiles = mine ? await getConversationProfiles(mine.conversation_id) : [];
  const partnerName = profiles.find((p) => p.id !== userId)?.display_name ?? "them";

  return <SearchView conversationId={mine?.conversation_id ?? null} meId={userId} partnerName={partnerName} />;
}
