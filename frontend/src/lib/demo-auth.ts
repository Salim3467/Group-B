import { createHmac, timingSafeEqual } from "node:crypto";

export type DemoRole = "admin" | "IT" | "HR" | "Digital Banking" | "Finance & Planning";
export type DemoSession = { username: string; role: DemoRole; department: string | null; exp: number };
export const SESSION_COOKIE = "kri_demo_session";
const SESSION_SECONDS = 8 * 60 * 60;

function secret() {
  const value = process.env.DEMO_AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("DEMO_AUTH_SECRET must be configured with at least 32 characters.");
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
    { username: process.env.DEMO_ADMIN_USERNAME, password: process.env.DEMO_ADMIN_PASSWORD, role: "admin" as const, department: null },
    { username: process.env.DEMO_IT_USERNAME, password: process.env.DEMO_IT_PASSWORD, role: "IT" as const, department: "IT" },
    { username: process.env.DEMO_HR_USERNAME, password: process.env.DEMO_HR_PASSWORD, role: "HR" as const, department: "HR" },
    { username: process.env.DEMO_DIGI_USERNAME, password: process.env.DEMO_DIGI_PASSWORD, role: "Digital Banking" as const, department: "Digital Banking" },
    { username: process.env.DEMO_FNP_USERNAME, password: process.env.DEMO_FNP_PASSWORD, role: "Finance & Planning" as const, department: "Finance & Planning" },
  ];
}
export function credentialsConfigured() {
  return Boolean(process.env.DEMO_AUTH_SECRET && process.env.DEMO_AUTH_SECRET.length >= 32 && getDemoCredentials().every(x => x.username && x.password));
}
export { SESSION_SECONDS };
