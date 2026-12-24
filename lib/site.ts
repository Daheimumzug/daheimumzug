/** Name and address of the site. The address can be changed without touching the code. */
export const BRAND = "Was soll weg?";
// On Vercel the main domain of the project is used, so links are right before and after a move to a new domain.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.SITE_URL || (host ? `https://${host}` : "https://www.wassollweg.de")).replace(/\/$/, "");
/** The admin area, and with it receiving requests, only runs where VERWALTUNG=1 is set. */
export const enabled = () => process.env.VERWALTUNG === "1";
/** Search engines may only list the site when OFFEN=1 is set for the build. Until then it is a draft. */
export const OPEN = process.env.OFFEN === "1";
