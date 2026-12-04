import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/demo-auth";
import { deleteCentralSubmissionsByDepartment } from "@/lib/central-submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? verifySessionToken(token) : null;
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Only an authenticated ORMD Admin can reset IT submissions." }, { status: 403 });
  }

  try {
    const removed = await deleteCentralSubmissionsByDepartment("IT");
    return NextResponse.json({ ok: true, department: "IT", removed });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to reset IT submissions." },
      { status: 503 },
    );
  }
}
