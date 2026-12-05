import { NextRequest, NextResponse } from "next/server"

function validRedirectUri(value: string) {
  try {
    const uri = new URL(value)
    if (uri.hash || uri.username || uri.password) return false
    if (uri.protocol === "https:") return Boolean(uri.hostname)
    if (uri.protocol === "http:") return ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname)
    const scheme = uri.protocol.slice(0, -1)
    return !["javascript", "data", "file"].includes(scheme)
      && /^[a-z][a-z0-9+.-]*$/.test(scheme)
      && (scheme.includes(".") || ["cursor", "claude", "vscode"].includes(scheme))
  } catch {
    return false
  }
}

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const redirectUri = params.get("redirect_uri") || ""
  if (params.get("response_type") !== "code" || params.get("code_challenge_method") !== "S256"
    || !params.get("client_id") || !params.get("state") || !params.get("code_challenge")
    || !validRedirectUri(redirectUri)) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 })
  }
  const login = new URL("/mcp-connect", request.url)
  params.forEach((value, key) => login.searchParams.set(key, value))
  return NextResponse.redirect(login)
}
