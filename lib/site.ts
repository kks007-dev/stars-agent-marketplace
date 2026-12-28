export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const LANDING_URL = (process.env.NEXT_PUBLIC_LANDING_URL || "https://starsportal.org").replace(/\/$/, "");
export const DONATE_URL = `${LANDING_URL}/donate`;
export const STARS_PORTAL_URL = "https://app.starsportal.org";
// Hidden from the header until Orbit has a public address.
export const ORBIT_URL = (process.env.NEXT_PUBLIC_ORBIT_URL || "").replace(/\/$/, "");
export const REPO_URL = (process.env.NEXT_PUBLIC_REPO_URL || "").replace(/\/$/, "");

const production = process.env.NODE_ENV === "production";
const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "";
const secretKey = process.env.CLERK_SECRET_KEY || "";

// Production is a public catalog unless STARS_SHARED_LOGIN is explicitly on, so
// stray keys never switch accounts on by accident. It then uses the STARS
// Portal's own Clerk instance, which needs live keys and a real HTTPS address.
const sharedLogin = process.env.STARS_SHARED_LOGIN === "true" &&
  publishableKey.startsWith("pk_live_") && SITE_URL.startsWith("https://");
export const HAS_CLERK = (!production || sharedLogin) && Boolean(publishableKey && secretKey);
// Only sessions started on these sites count as signed in here.
export const AUTHORIZED_PARTIES = production ? [SITE_URL] : ["http://localhost:3000", "http://127.0.0.1:3000"];

// Production hosts the prompt catalog only. Hosted chat requires a separate
// youth privacy, safety, and distributed quota review before rollout.
export const HOSTED_CHAT_ENABLED = !production && HAS_CLERK &&
  process.env.STARS_ENABLE_LOCAL_CHAT === "true" && Boolean(process.env.ANTHROPIC_API_KEY);
