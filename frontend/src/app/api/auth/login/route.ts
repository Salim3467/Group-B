import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createSessionToken, credentialsConfigured, getDemoCredentials, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/demo-auth";

export const runtime = "nodejs";
function safeEqual(a: string, b: string) {
  const left = createHmac("sha256", "demo-login-compare").update(a).digest();
  const right = createHmac("sha256", "demo-login-compare").update(b).digest();
  return timingSafeEqual(left, right);
}
export async function POST(request: NextRequest) {
  if (!credentialsConfigured()) return NextResponse.json({ error: "Demo login is not configured. Ask the deployment administrator to add the required environment variables." }, { status: 503 });
  let body: { username?: string; password?: string; loginCategory?: "ho" | "admin"; department?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const username = String(body.username ?? "").trim();
  const password = String(body.password ?? "");
  const match = getDemoCredentials().find(item => item.username && item.password && safeEqual(username, item.username) && safeEqual(password, item.password));
  if (!match) return NextResponse.json({ error: "Username or password is incorrect." }, { status: 401 });
  if (body.loginCategory === "admin" && match.role !== "admin") return NextResponse.json({ error: "This account is not an ORMD Admin account. Please select HO Units." }, { status: 403 });
  if (body.loginCategory === "ho" && (match.role === "admin" || (body.department && match.department !== body.department))) return NextResponse.json({ error: "The selected HO unit does not match this login account." }, { status: 403 });
  const token = createSessionToken({ username: match.username!, role: match.role, department: match.department });
  const redirectTo = match.role === "admin" ? "/dashboard" : match.role === "Finance & Planning" ? "/finance-planning" : "/department-portal";
  const response = NextResponse.json({ ok: true, redirectTo });
  response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_SECONDS });
  return response;
}
