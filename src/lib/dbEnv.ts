/**
 * Hosting integrations name their connection strings differently. Map them onto
 * the two names the Prisma schema reads:
 *  - DATABASE_URL: pooled, for app queries. Prefer POSTGRES_PRISMA_URL, which
 *    Neon tunes for Prisma behind its connection pooler.
 *  - DATABASE_URL_UNPOOLED: direct, for migrations.
 * Local SQLite (file:) URLs are left alone.
 */
export function applyDatabaseEnvFallbacks(env: NodeJS.ProcessEnv = process.env) {
  if (env.POSTGRES_PRISMA_URL && !env.DATABASE_URL?.startsWith("file:")) env.DATABASE_URL = env.POSTGRES_PRISMA_URL;
  env.DATABASE_URL ||= env.POSTGRES_URL || "";
  env.DATABASE_URL_UNPOOLED ||= env.POSTGRES_URL_NON_POOLING || env.DATABASE_URL;
}
