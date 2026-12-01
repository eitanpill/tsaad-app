/**
 * הכתובת הראשית בלבד (א7). האתר עונה גם ב־tsaad-app.vercel.app, אבל שם כל שליחת טופס נדחית בבדיקת ה־Origin
 * (APP_ORIGIN). לכן בפרודקשן בקשת דף לכתובת *.vercel.app מועברת (308) לאותו נתיב בכתובת הראשית.
 * רק ב־VERCEL_ENV=production: לתצוגות מקדימות (preview) יש כתובות vercel.app משלהן והן נשארות כמו שהן.
 */
export function canonicalRedirect(args: {
  host: string | null;
  pathAndQuery: string;
  appOrigin: string | undefined;
  vercelEnv: string | undefined;
}): string | null {
  if (args.vercelEnv !== "production" || !args.appOrigin || !args.host) return null;
  let target: URL;
  try {
    target = new URL(args.appOrigin);
  } catch {
    return null;
  }
  const host = args.host.toLowerCase();
  if (host === target.host || !host.endsWith(".vercel.app")) return null;
  return `${target.origin}${args.pathAndQuery.startsWith("/") ? args.pathAndQuery : "/"}`;
}
