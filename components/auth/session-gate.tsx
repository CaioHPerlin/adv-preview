"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Dashboard } from "@/components/processos/dashboard";
import { LoginScreen } from "@/components/auth/login-screen";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function SessionGate() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    let client;
    try {
      client = getSupabaseBrowserClient();
    } catch {
      Promise.resolve().then(() => active && setSession(null));
      return;
    }
    client.auth.getSession().then(({ data }) => active && setSession(data.session)).catch(() => active && setSession(null));
    const { data: listener } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  if (session === undefined) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">Carregando...</div>;
  }
  return session ? <Dashboard /> : <LoginScreen />;
}
