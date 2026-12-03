import { createHmac, timingSafeEqual } from "node:crypto";

export type DemoRole = "admin" | "IT" | "HR" | "Digital Banking" | "Finance & Planning";
export type DemoSession = { username: string; role: DemoRole; department: string | null; exp: number };
export const SESSION_COOKIE = "kri_demo_session";
const SESSION_SECONDS = 8 * 60 * 60;

// Public, demo-only fallback accounts so the hosted walkthrough works even
// before Vercel environment variables are configured. Never use these
// credentials or this fallback signing key for a live banking deployment.
const DEMO_FALLBACK_SECRET = "GROUP-B-DEMO-ONLY-SIGNING-KEY-CHANGE-BEFORE-REAL-USE-2026";
const DEMO_FALLBACK_CREDENTIALS = {
  admin: { username: "admin1", password: "123" },
  IT: { username: "IT1", password: "123" },
  HR: { username: "HR1", password: "123" },
  digital: { username: "Digi1", password: "123" },
  finance: { username: "FnP1", password: "123" },
};

function secret() {
  const value = process.env.DEMO_AUTH_SECRET || DEMO_FALLBACK_SECRET;
  if (value.length < 32) throw new Error("DEMO_AUTH_SECRET must be configured with at least 32 characters.");
  return value;
}
function b64(value: string) { return Buffer.from(value).toString("base64url"); }
export function createSessionToken(session: Omit<DemoSession, "exp">) {
  const payload = b64(JSON.stringify({ ...session, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS }));
  const signature = createHmac("sha256", secret()).update(payload).digest("base64url");
  return payload + "." + signature;
}
export function verifySessionToken(token: string): DemoSession | null {
  try {
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;
    const expected = createHmac("sha256", secret()).update(payload).digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as DemoSession;
    if (!session.username || !["admin", "IT", "HR", "Digital Banking", "Finance & Planning"].includes(session.role) || session.exp <= Math.floor(Date.now() / 1000)) return null;
    return session;
  } catch { return null; }
}
export function getDemoCredentials() {
  return [
    { username: process.env.DEMO_ADMIN_USERNAME || DEMO_FALLBACK_CREDENTIALS.admin.username, password: process.env.DEMO_ADMIN_PASSWORD || DEMO_FALLBACK_CREDENTIALS.admin.password, role: "admin" as const, department: null },
    { username: process.env.DEMO_IT_USERNAME || DEMO_FALLBACK_CREDENTIALS.IT.username, password: process.env.DEMO_IT_PASSWORD || DEMO_FALLBACK_CREDENTIALS.IT.password, role: "IT" as const, department: "IT" },
    { username: process.env.DEMO_HR_USERNAME || DEMO_FALLBACK_CREDENTIALS.HR.username, password: process.env.DEMO_HR_PASSWORD || DEMO_FALLBACK_CREDENTIALS.HR.password, role: "HR" as const, department: "HR" },
    { username: process.env.DEMO_DIGI_USERNAME || DEMO_FALLBACK_CREDENTIALS.digital.username, password: process.env.DEMO_DIGI_PASSWORD || DEMO_FALLBACK_CREDENTIALS.digital.password, role: "Digital Banking" as const, department: "Digital Banking" },
    { username: process.env.DEMO_FNP_USERNAME || DEMO_FALLBACK_CREDENTIALS.finance.username, password: process.env.DEMO_FNP_PASSWORD || DEMO_FALLBACK_CREDENTIALS.finance.password, role: "Finance & Planning" as const, department: "Finance & Planning" },
  ];
}
export function credentialsConfigured() {
  // The fallback makes this a ready-to-use demo login. Environment variables
  // can still override each account independently for a controlled demo.
  return true;
}
export { SESSION_SECONDS };
