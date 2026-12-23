import { redirect } from "next/navigation";
import SearchView from "@/components/SearchView";
import { getConversationInfo, getProfiles } from "@/lib/app-data";
import { getUserId } from "@/lib/auth";

export default async function SearchPage() {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const [mine, profiles] = await Promise.all([getConversationInfo(userId), getProfiles()]);
  const partnerName = profiles.find((p) => p.id !== userId)?.display_name ?? "them";

  return <SearchView conversationId={mine?.conversation_id ?? null} meId={userId} partnerName={partnerName} />;
}
