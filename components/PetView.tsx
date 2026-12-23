"use client";

import { useCallback, useEffect, useState } from "react";
import { Fish, Heart, Pencil, Sparkles, Zap } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import PolarBear from "@/components/PolarBear";

type Pet = { pet_name: string; hunger: number; joy: number; energy: number };
type Streak = { user_id: string; current_streak: number; best_streak: number; last_visit_on: string | null };

const defaultPet: Pet = { pet_name: "Nori", hunger: 76, joy: 72, energy: 84 };

function Meter({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-ink-soft dark:text-white/80">
        <span className="flex items-center gap-1.5">{icon}{label}</span><span>{value}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-brand-100 dark:bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-brand-300 to-brand-500 transition-[width] duration-500" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export default function PetView({
  conversationId,
  meId,
  meName,
  partnerName,
  initialPet,
  initialStreaks,
}: {
  conversationId: string;
  meId: string;
  meName: string;
  partnerName: string;
  initialPet: Pet | null;
  initialStreaks: Streak[];
}) {
  const supabase = createClient();
  const [pet, setPet] = useState<Pet>(initialPet ?? defaultPet);
  const [streaks, setStreaks] = useState(initialStreaks);
  const [busy, setBusy] = useState<"feed" | "play" | "rename" | null>(null);
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState("");
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(initialPet?.pet_name ?? "Nori");

  const refresh = useCallback(async () => {
    const [p, s] = await Promise.all([
      supabase.from("shared_pets").select("pet_name, hunger, joy, energy").eq("conversation_id", conversationId).maybeSingle(),
      supabase.from("pet_streaks").select("user_id, current_streak, best_streak, last_visit_on").eq("conversation_id", conversationId),
    ]);
    if (p.data) {
      setPet(p.data as Pet);
      setNameDraft(p.data.pet_name);
    }
    if (s.data) setStreaks(s.data as Streak[]);
  }, [conversationId, supabase]);

  useEffect(() => {
    const channel = supabase
      .channel(`shared-pet-${conversationId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "shared_pets", filter: `conversation_id=eq.${conversationId}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "pet_streaks", filter: `conversation_id=eq.${conversationId}` }, refresh)
      .subscribe();
    void refresh();
    return () => { void supabase.removeChannel(channel); };
  }, [conversationId, refresh, supabase]);

  async function action(kind: "feed" | "play") {
    setBusy(kind);
    setNotice("");
    const { error } = await supabase.rpc("pet_do_action", { p_conversation_id: conversationId, p_action: kind });
    if (error) setNotice("Couldn’t update Nori just now. Please try again.");
    else {
      if (kind === "play") {
        setPlaying(true);
        window.setTimeout(() => setPlaying(false), 1100);
        setNotice(`${meName} played with ${pet.pet_name}. He’s glowing!`);
      } else setNotice(`${meName} gave ${pet.pet_name} a little fish snack. Yum!`);
      await refresh();
    }
    setBusy(null);
  }

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setBusy("rename");
    const { error } = await supabase.rpc("pet_rename", { p_conversation_id: conversationId, p_pet_name: nameDraft.trim() });
    setNotice(error ? "Couldn’t rename your bear. Try a name under 25 characters." : "Your bear has a new name!");
    setRenaming(false);
    await refresh();
    setBusy(null);
  }

  const streakFor = (userId: string) => streaks.find((s) => s.user_id === userId);
  const myStreak = streakFor(meId);
  const partnerStreak = streaks.find((s) => s.user_id !== meId);

  return (
    <div className="safe-top h-full overflow-y-auto">
      <div className="mx-auto max-w-xl px-5 pb-10 pt-5">
        <header className="text-center">
          <div className="inline-flex items-center gap-2 text-brand-500"><Heart size={18} className="fill-current" /><span className="text-xs font-extrabold uppercase tracking-[.22em]">Your shared little world</span></div>
          <h1 className="mt-1 text-3xl font-black text-ink dark:text-white">Meet {pet.pet_name} 🐻‍❄️</h1>
          <p className="mt-1 text-sm text-ink-muted">A tiny bear for the two of you to look after together.</p>
        </header>

        <section className="relative mt-5 overflow-hidden rounded-[2rem] border border-white/80 bg-gradient-to-b from-[#effbff] via-[#f8f4ff] to-[#fff0f7] p-4 shadow-card dark:border-white/10 dark:from-[#272442] dark:via-[#28203e] dark:to-[#33213d]">
          <div className="pointer-events-none absolute -left-8 top-7 h-28 w-28 rounded-full bg-white/60 blur-2xl dark:bg-white/10" />
          <div className="pointer-events-none absolute right-7 top-9 text-2xl text-brand-300">✦</div>
          <div className="pointer-events-none absolute left-10 top-20 text-sm text-sky-300">✧</div>
          <div className="relative mx-auto h-56 w-60 max-w-full sm:h-64 sm:w-72"><PolarBear playing={playing} /></div>
          <div className="relative mx-auto -mt-1 max-w-sm rounded-2xl border border-white/70 bg-white/70 px-4 py-3 text-center shadow-sm backdrop-blur dark:border-white/10 dark:bg-black/10">
            <p className="font-bold text-ink dark:text-white">{pet.joy > 75 ? "I’m so happy you’re here!" : pet.hunger < 35 ? "Could I have a little snack?" : "Can we play together?"}</p>
            <p className="mt-0.5 text-xs text-ink-muted">{pet.joy > 75 ? "Your visits make my whole day." : "Little moments with both of you make me feel loved."}</p>
          </div>
        </section>

        <section className="mt-4 rounded-3xl border border-brand-100 bg-white/75 p-4 shadow-card dark:border-white/10 dark:bg-white/5">
          <div className="mb-4 flex items-center justify-between">
            <div><h2 className="text-lg font-extrabold text-ink dark:text-white">Bear care</h2><p className="text-xs text-ink-muted">Your actions update on both phones.</p></div>
            <button onClick={() => setRenaming((v) => !v)} className="flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold text-brand-600 hover:bg-brand-50 dark:text-brand-200 dark:hover:bg-white/10"><Pencil size={14} /> Rename</button>
          </div>
          {renaming && <form onSubmit={saveName} className="mb-4 flex gap-2"><input value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} maxLength={24} aria-label="Polar bear name" className="min-w-0 flex-1 rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 dark:border-white/15 dark:bg-white/5 dark:text-white" /><button disabled={busy === "rename" || !nameDraft.trim()} className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Save</button></form>}
          <div className="grid gap-3 sm:grid-cols-3">
            <Meter label="Tummy" value={pet.hunger} icon={<Fish size={14} className="text-sky-500" />} />
            <Meter label="Happiness" value={pet.joy} icon={<Heart size={14} className="fill-pink-400 text-pink-400" />} />
            <Meter label="Energy" value={pet.energy} icon={<Zap size={14} className="fill-amber-300 text-amber-500" />} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => action("feed")} disabled={busy !== null} className="flex items-center justify-center gap-2 rounded-2xl bg-sky-100 px-3 py-3 font-bold text-sky-800 transition hover:-translate-y-0.5 hover:bg-sky-200 disabled:opacity-55 dark:bg-sky-400/15 dark:text-sky-100"><Fish size={18} /> {busy === "feed" ? "Feeding…" : `Feed ${pet.pet_name}`}</button>
            <button onClick={() => action("play")} disabled={busy !== null} className="flex items-center justify-center gap-2 rounded-2xl bg-brand-100 px-3 py-3 font-bold text-brand-700 transition hover:-translate-y-0.5 hover:bg-brand-200 disabled:opacity-55 dark:bg-brand-500/20 dark:text-brand-100"><Sparkles size={18} /> {busy === "play" ? "Playing…" : "Play together"}</button>
          </div>
          {notice && <p role="status" className="mt-3 text-center text-sm text-ink-muted">{notice}</p>}
        </section>

        <section className="mt-4 rounded-3xl border border-brand-100 bg-white/75 p-4 shadow-card dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-2"><span className="text-xl">🔥</span><div><h2 className="font-extrabold text-ink dark:text-white">Our daily visits</h2><p className="text-xs text-ink-muted">Come by once a day to keep your own streak going.</p></div></div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              { id: meId, name: meName, streak: myStreak },
              { id: "partner", name: partnerName, streak: partnerStreak },
            ].map(({ id, name, streak }) => (
              <div key={id} className="rounded-2xl bg-brand-50/80 px-3 py-3 dark:bg-white/5"><p className="truncate text-xs font-bold text-ink-muted">{name}</p><p className="mt-1 text-lg font-black text-brand-600 dark:text-brand-200">{streak?.current_streak ?? 0} day{streak?.current_streak === 1 ? "" : "s"}</p><p className="text-[11px] text-ink-muted">best {streak?.best_streak ?? 0} days</p></div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
