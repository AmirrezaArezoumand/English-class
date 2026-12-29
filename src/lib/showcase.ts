import "server-only";

// The public preview is read-only. A configured database always takes precedence.
export const isShowcase = !process.env.DATABASE_URL &&
  (process.env.VERCEL === "1" || process.env.SHOWCASE === "1");
