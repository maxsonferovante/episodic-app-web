import { NextRequest } from "next/server"

const apiBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "")

async function proxy(request: NextRequest) {
  if (!apiBase) return new Response("MCP API is not configured", { status: 503 })

  const headers = new Headers(request.headers)
  for (const header of ["host", "content-length", "connection", "transfer-encoding", "accept-encoding"]) {
    headers.delete(header)
  }

  const response = await fetch(`${apiBase}/mcp`, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer(),
    cache: "no-store",
  })

  const responseHeaders = new Headers(response.headers)
  const challenge = responseHeaders.get("x-amzn-remapped-www-authenticate")
  if (challenge) {
    responseHeaders.set("www-authenticate", challenge)
    responseHeaders.delete("x-amzn-remapped-www-authenticate")
  }
  for (const header of ["content-length", "content-encoding", "transfer-encoding", "connection", "server"]) {
    responseHeaders.delete(header)
  }

  return new Response(response.body, { status: response.status, headers: responseHeaders })
}

export const GET = proxy
export const POST = proxy

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { "Allow": "GET, POST, OPTIONS" } })
}
