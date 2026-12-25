import { redirect } from "next/navigation";
import PetView from "@/components/PetView";
import { getConversationInfo, getConversationProfiles } from "@/lib/app-data";
import { getUserId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import PolarBear from "@/components/PolarBear";

export default async function PetPage() {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const supabase = await createClient();
  const membership = await getConversationInfo(userId);

  if (!membership) {
    return (
      <div className="safe-top grid h-full place-items-center px-6 text-center">
        <div><div className="mx-auto h-28 w-28"><PolarBear /></div><h1 className="mt-3 text-xl font-semibold text-ink dark:text-white">Your bear is waiting</h1><p className="mt-1 max-w-sm text-sm text-ink-muted">When your person joins your space, you’ll both meet your polar bear here.</p></div>
      </div>
    );
  }

  const conversationId = membership.conversation_id;
  const [pet, streaks, profiles] = await Promise.all([
    supabase.from("shared_pets").select("pet_name, hunger, joy, energy").eq("conversation_id", conversationId).maybeSingle(),
    supabase.from("pet_streaks").select("user_id, current_streak, best_streak, last_visit_on").eq("conversation_id", conversationId),
    getConversationProfiles(conversationId),
  ]);
  if (pet.error || streaks.error) {
    return (
      <div className="safe-top grid h-full place-items-center px-6 text-center">
        <div><div className="mx-auto h-28 w-28"><PolarBear /></div><h1 className="mt-3 text-xl font-semibold text-ink dark:text-white">One setup step left</h1><p className="mt-1 max-w-sm text-sm text-ink-muted">Run <code>supabase/migrations/0007_polar_bear_pet.sql</code> in your Supabase SQL Editor, then reload this page.</p></div>
      </div>
    );
  }
  const me = profiles.find((profile) => profile.id === userId)?.display_name ?? "You";
  const partner = profiles.find((profile) => profile.id !== userId)?.display_name ?? "Your person";

  return (
    <PetView
      conversationId={conversationId}
      meId={userId}
      meName={me}
      partnerName={partner}
      initialPet={pet.data}
      initialStreaks={streaks.data ?? []}
    />
  );
}
