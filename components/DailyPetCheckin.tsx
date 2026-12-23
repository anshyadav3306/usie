"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export default function DailyPetCheckin({ conversationId }: { conversationId: string | null }) {
  useEffect(() => {
    if (!conversationId) return;
    const supabase = createClient();
    const checkIn = () => {
      void supabase.rpc("pet_check_in", { p_conversation_id: conversationId }).then(({ error }) => {
        if (error) console.warn("usie: pet daily visit could not be saved", error.message);
      });
    };
    checkIn();
    document.addEventListener("visibilitychange", checkIn);
    return () => document.removeEventListener("visibilitychange", checkIn);
  }, [conversationId]);

  return null;
}
