/** The public address of the site, read at run time so one build serves any domain. */
export function appOrigin(): string {
  return new URL(process.env.APP_ORIGIN || "http://localhost:3000").origin;
}
