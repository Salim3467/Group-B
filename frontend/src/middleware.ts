import { NextRequest, NextResponse } from "next/server";

const COOKIE = "kri_demo_session";
const ADMIN_PATHS = ["/dashboard", "/admin", "/ormd-communications", "/kri-workspace", "/kri-report", "/operational-tolerance"];
function decodeBase64Url(value: string) { const normalized = value.replace(/-/g, "+").replace(/_/g, "/"); return atob(normalized + "=".repeat((4 - normalized.length % 4) % 4)); }
async function validSession(token: string | undefined) {
  try {
    if (!token) return null;
    const [payload, signature] = token.split(".");
    const secret = process.env.DEMO_AUTH_SECRET;
    if (!payload || !signature || !secret || secret.length < 32) return null;
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify("HMAC", key, Uint8Array.from(decodeBase64Url(signature), c => c.charCodeAt(0)), new TextEncoder().encode(payload));
    if (!valid) return null;
    const data = JSON.parse(decodeBase64Url(payload)) as { username: string; role: string; department: string | null; exp: number };
    if (!data.username || data.exp <= Math.floor(Date.now() / 1000) || !["admin", "IT", "HR", "Digital Banking", "Finance & Planning"].includes(data.role)) return null;
    return data;
  } catch { return null; }
}
export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === "/" ) return NextResponse.redirect(new URL("/dashboard", request.url));
  if (path === "/dashboard" || path.startsWith("/dashboard/")) return NextResponse.next();
  if (["/api/kri/inspect", "/api/kri/report", "/api/kri/excel"].includes(path)) return NextResponse.next();
  if (path.startsWith("/api/auth/")) return NextResponse.next();
  const session = await validSession(request.cookies.get(COOKIE)?.value);
  const isApi = path.startsWith("/api/");
  if (!session) {
    if (isApi) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    const url = new URL("/", request.url); url.searchParams.set("next", path); return NextResponse.redirect(url);
  }

  const isAdminPath = ADMIN_PATHS.some(item => path === item || path.startsWith(item + "/"));
  const isFinancePage = path === "/finance-planning" || path.startsWith("/finance-planning/");
  const isFinanceApi = path === "/api/finance-planning" || path.startsWith("/api/finance-planning/");
  if (isApi) {
    if (path === "/api/submissions" || path.startsWith("/api/submissions/")) return NextResponse.next();
    if (isFinanceApi && (session.role === "admin" || session.role === "Finance & Planning")) return NextResponse.next();
    if (session.role !== "admin") return NextResponse.json({ error: "You do not have access to this API." }, { status: 403 });
  }
  if (isFinancePage && session.role !== "admin" && session.role !== "Finance & Planning") {
    return NextResponse.redirect(new URL("/department-portal", request.url));
  }
  if (session.role !== "admin" && isAdminPath) {
    if (isApi) return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    return NextResponse.redirect(new URL(session.role === "Finance & Planning" ? "/finance-planning" : "/department-portal", request.url));
  }
  if (session.role === "admin" && path === "/department-portal") return NextResponse.redirect(new URL("/admin", request.url));
  if (session.role === "Finance & Planning" && path === "/department-portal") return NextResponse.redirect(new URL("/finance-planning", request.url));
  if (session.role !== "admin" && session.role !== "Finance & Planning" && isFinanceApi) return NextResponse.json({ error: "Finance & Planning access required." }, { status: 403 });
  return NextResponse.next();
}
export const config = { matcher: ["/dashboard/:path*", "/admin/:path*", "/ormd-communications/:path*", "/finance-planning/:path*", "/kri-workspace/:path*", "/kri-report/:path*", "/operational-tolerance/:path*", "/department-portal/:path*", "/api/:path*"] };
