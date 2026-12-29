/** The public address of the site, read at run time so one build serves any domain. */
export function appOrigin(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return new URL(process.env.APP_ORIGIN || (vercel ? `https://${vercel}` : "http://localhost:3000")).origin;
}
