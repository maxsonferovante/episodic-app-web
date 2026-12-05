import { NextResponse } from "next/server"

const apiBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "")
const origin = process.env.MCP_OAUTH_ISSUER || "https://episodic-app-web.vercel.app"

export function GET() {
  if (!apiBase) {
    return NextResponse.json({ error: "API URL is not configured" }, { status: 503 })
  }
  return NextResponse.json({
    resource: `${apiBase}/mcp`,
    authorization_servers: [origin],
    bearer_methods_supported: ["header"],
    scopes_supported: ["episodic:read", "episodic:write"],
    resource_name: "Episodic MCP",
  }, { headers: { "Cache-Control": "public, max-age=300" } })
}
