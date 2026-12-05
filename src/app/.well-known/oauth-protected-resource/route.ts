import { NextResponse } from "next/server"

const origin = process.env.MCP_OAUTH_ISSUER || "https://episodic-app-web.vercel.app"

export function GET() {
  return NextResponse.json({
    resource: `${origin}/mcp`,
    authorization_servers: [origin],
    bearer_methods_supported: ["header"],
    scopes_supported: ["episodic:read", "episodic:write"],
    resource_name: "Episodic MCP",
  }, { headers: { "Cache-Control": "public, max-age=300" } })
}
