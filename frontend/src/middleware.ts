import { NextRequest, NextResponse } from "next/server";

// Public demo mode: the five portal entry points intentionally do not require login.
// Do not use this configuration with confidential or production banking data.
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/ormd-communications/:path*", "/finance-planning/:path*", "/kri-workspace/:path*", "/kri-report/:path*", "/operational-tolerance/:path*", "/department-portal/:path*", "/it/:path*", "/digital-banking/:path*", "/hr/:path*", "/api/:path*"],
};
