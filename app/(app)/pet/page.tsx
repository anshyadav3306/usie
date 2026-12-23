import { redirect } from "next/navigation";
import PetView from "@/components/PetView";
import { getUserId } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function PetPage() {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const supabase = await createClient();
  const [membership, profiles] = await Promise.all([
    supabase.from("conversation_members").select("conversation_id").eq("user_id", userId).limit(1).maybeSingle(),
    supabase.from("profiles").select("id, display_name"),
  ]);

  if (!membership.data) {
    return (
      <div className="safe-top grid h-full place-items-center px-6 text-center">
        <div><p className="text-5xl">🐻‍❄️</p><h1 className="mt-3 text-xl font-extrabold text-ink dark:text-white">Your bear is waiting</h1><p className="mt-1 max-w-sm text-sm text-ink-muted">When your person joins your space, you’ll both meet your polar bear here.</p></div>
      </div>
    );
  }

  const conversationId = membership.data.conversation_id;
  const [pet, streaks] = await Promise.all([
    supabase.from("shared_pets").select("pet_name, hunger, joy, energy").eq("conversation_id", conversationId).maybeSingle(),
    supabase.from("pet_streaks").select("user_id, current_streak, best_streak, last_visit_on").eq("conversation_id", conversationId),
  ]);
  if (pet.error || streaks.error) {
    return (
      <div className="safe-top grid h-full place-items-center px-6 text-center">
        <div><p className="text-5xl">🐻‍❄️</p><h1 className="mt-3 text-xl font-extrabold text-ink dark:text-white">One tiny setup step left</h1><p className="mt-1 max-w-sm text-sm text-ink-muted">Run <code>supabase/migrations/0007_polar_bear_pet.sql</code> in your Supabase SQL Editor, then reload this page.</p></div>
      </div>
    );
  }
  const me = profiles.data?.find((profile) => profile.id === userId)?.display_name ?? "You";
  const partner = profiles.data?.find((profile) => profile.id !== userId)?.display_name ?? "Your person";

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
