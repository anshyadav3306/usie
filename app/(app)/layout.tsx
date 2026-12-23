import { redirect } from "next/navigation";
import NavFrame from "@/components/NavFrame";
import { getUserId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const supabase = await createClient();
  const { data } = await supabase
    .from("conversation_members")
    .select("conversation_id")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();
  return <NavFrame conversationId={data?.conversation_id ?? null}>{children}</NavFrame>;
}
