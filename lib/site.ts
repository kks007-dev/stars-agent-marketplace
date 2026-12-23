export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const LANDING_URL = (process.env.NEXT_PUBLIC_LANDING_URL || "https://starsportal.org").replace(/\/$/, "");
export const DONATE_URL = `${LANDING_URL}/donate`;
export const STARS_PORTAL_URL = "https://app.starsportal.org";
export const REPO_URL = (process.env.NEXT_PUBLIC_REPO_URL || "").replace(/\/$/, "");

const production = process.env.NODE_ENV === "production";
const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "";
const secretKey = process.env.CLERK_SECRET_KEY || "";

// This release is a public catalog. Preview and production must not create
// accounts or load Clerk, even if live-looking keys are unintentionally set.
export const HAS_CLERK = !production && Boolean(publishableKey && secretKey);
export const AUTHORIZED_PARTIES = ["http://localhost:3000", "http://127.0.0.1:3000"];

// Production hosts the prompt catalog only. Hosted chat requires a separate
// youth privacy, safety, and distributed quota review before rollout.
export const HOSTED_CHAT_ENABLED = !production && HAS_CLERK &&
  process.env.STARS_ENABLE_LOCAL_CHAT === "true" && Boolean(process.env.ANTHROPIC_API_KEY);
