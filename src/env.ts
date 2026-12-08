export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  CACHE: KVNamespace;
  UPLOADS?: R2Bucket; // optional until R2 is enabled on the account
  AI?: Ai;
  RL_READ: RateLimit;
  RL_WRITE: RateLimit;
  RL_AI: RateLimit;
  RL_LOGIN: RateLimit;
  SITE_NAME: string;
  TURNSTILE_SITE_KEY: string;
  TURNSTILE_SECRET?: string;
  IP_HASH_SALT?: string;
  AI_ENABLED: string;
  AI_MODEL: string;
  SEBI_PAGES_PER_RUN: string;
  CONTACT_EMAIL: string;
}

export interface AdminSession {
  adminId: number;
  email: string;
  name: string;
  role: 'admin' | 'moderator';
}

export type AppEnv = { Bindings: Env; Variables: { admin?: AdminSession; requestId: string } };

export const FACT_KINDS = ['registration', 'paid_posts', 'earnings', 'past_calls'] as const;
export type FactKind = (typeof FACT_KINDS)[number];

export const SOURCE_KINDS = ['sebi_list', 'creator_post', 'bio_link', 'parrva', 'news', 'other'] as const;
export const PLATFORMS = ['instagram', 'youtube', 'x', 'telegram', 'facebook', 'linkedin', 'website', 'other'] as const;
