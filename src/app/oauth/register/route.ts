import { NextRequest, NextResponse } from "next/server"

const apiBase = process.env.NEXT_PUBLIC_API_URL

export async function POST(request: NextRequest) {
  if (!apiBase) return NextResponse.json({ error: "OAuth registration is unavailable" }, { status: 503 })
  const response = await fetch(`${apiBase}/api/v1/auth/mcp/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
    cache: "no-store",
  })
  return new NextResponse(await response.text(), {
    status: response.status,
    headers: { "Content-Type": response.headers.get("Content-Type") || "application/json", "Cache-Control": "no-store" },
  })
}
