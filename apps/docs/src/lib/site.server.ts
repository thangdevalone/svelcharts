/** Address of the live site. Vercel sets the variable while it builds. */
export const siteUrl = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'svelcharts.vercel.app'}`;
