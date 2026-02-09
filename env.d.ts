export {};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEXT_PUBLIC_SUPABASE_URL: string;
      NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
      N8N_WEBHOOK_URL?: string;
      NODE_ENV: "development" | "production" | "test";
    }
  }
}
