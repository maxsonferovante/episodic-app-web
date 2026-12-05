import { NextResponse } from "next/server"

const origin = process.env.MCP_OAUTH_ISSUER || "https://episodic-app-web.vercel.app"

export function GET() {
  return NextResponse.json({
    issuer: origin,
    authorization_endpoint: `${origin}/oauth/authorize`,
    token_endpoint: `${origin}/oauth/token`,
    registration_endpoint: `${origin}/oauth/register`,
    response_types_supported: ["code"],
    response_modes_supported: ["query"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    scopes_supported: ["episodic:read", "episodic:write"],
    authorization_response_iss_parameter_supported: true,
  }, { headers: { "Cache-Control": "public, max-age=300" } })
}
