/**
 * Hosting integrations name their connection strings differently (Neon's own
 * integration vs. Vercel Postgres-style names). Map them onto the two names
 * the Prisma schema reads, so either setup works.
 */
export function applyDatabaseEnvFallbacks(env: NodeJS.ProcessEnv = process.env) {
  env.DATABASE_URL ||= env.POSTGRES_PRISMA_URL || env.POSTGRES_URL || "";
  env.DATABASE_URL_UNPOOLED ||= env.POSTGRES_URL_NON_POOLING || env.POSTGRES_URL_NO_SSL || env.DATABASE_URL;
}
