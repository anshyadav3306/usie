import { redirect } from "next/navigation";
import NavFrame from "@/components/NavFrame";
import { getConversationInfo } from "@/lib/app-data";
import { getUserId } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const membership = await getConversationInfo(userId);
  return <NavFrame conversationId={membership?.conversation_id ?? null}>{children}</NavFrame>;
}
