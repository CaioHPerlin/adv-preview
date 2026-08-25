interface Env {
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
}

export default {
  async scheduled(_controller: ScheduledController, env: Env, _context: ExecutionContext): Promise<void> {
    try {
      const response = await fetch(`${env.SUPABASE_URL}/rest/v1/processos?select=id&limit=1`, {
        headers: {
          apikey: env.SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${env.SUPABASE_PUBLISHABLE_KEY}`,
        },
      });
      if (!response.ok) {
        console.error("Supabase keep-alive request failed", { status: response.status });
        return;
      }
      console.log("Supabase keep-alive request succeeded", { status: response.status });
    } catch {
      console.error("Supabase keep-alive request failed before receiving a response");
    }
  },
} satisfies ExportedHandler<Env>;
