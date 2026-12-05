"use client"

import { Suspense, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Center, Heading, Spinner, Text, VStack } from "@chakra-ui/react"
import { GoogleButton } from "@/components/google-button"
import { createMcpAuthorizationCode, googleLogin, type McpAuthorizeParams } from "@/lib/api"

function McpConnectContent() {
  const searchParams = useSearchParams()
  const oauth = useMemo((): McpAuthorizeParams | null => {
    const client_id = searchParams.get("client_id") || ""
    const redirect_uri = searchParams.get("redirect_uri") || ""
    const resource = searchParams.get("resource") || ""
    const code_challenge = searchParams.get("code_challenge") || ""
    const state = searchParams.get("state") || ""
    const code_challenge_method = searchParams.get("code_challenge_method")
    if (!client_id || !resource || !code_challenge || state.length < 16 || code_challenge_method !== "S256") return null
    try {
      const callback = new URL(redirect_uri)
      if (callback.hash || callback.username || callback.password) return null
      if (callback.protocol === "https:" && callback.hostname) {
        // Registered HTTPS redirect URI.
      } else if (callback.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(callback.hostname)) {
        // OAuth native app loopback callback.
      } else {
        const scheme = callback.protocol.slice(0, -1)
        if (["javascript", "data", "file"].includes(scheme) || !/^[a-z][a-z0-9+.-]*$/.test(scheme)
          || !(scheme.includes(".") || ["cursor", "claude", "vscode"].includes(scheme))) return null
      }
    } catch { return null }
    return {
      client_id,
      redirect_uri,
      resource,
      code_challenge,
      code_challenge_method,
      scope: searchParams.get("scope") || "episodic:read",
      state,
    }
  }, [searchParams])

  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function finishGoogleLogin(idToken: string) {
    if (!oauth) return
    setBusy(true)
    setError("")
    try {
      const session = await googleLogin(idToken)
      const { code, state } = await createMcpAuthorizationCode(session.accessToken, oauth)
      const callback = new URL(oauth.redirect_uri)
      callback.searchParams.set("code", code)
      callback.searchParams.set("state", state)
      callback.searchParams.set("iss", process.env.NEXT_PUBLIC_MCP_OAUTH_ISSUER || "https://episodic-app-web.vercel.app")
      window.location.assign(callback.toString())
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível entrar com o Google.")
      setBusy(false)
    }
  }

  if (busy) {
    return <Center minH="100vh"><VStack gap={3}><Spinner /><Text>Entrando e conectando ao MCP…</Text></VStack></Center>
  }

  return (
    <Center minH="100vh" bg="bg.subtle" px={4} py={10}>
      <VStack align="stretch" gap={5} w="full" maxW="lg" p={{ base: 6, md: 8 }} borderWidth="2px" borderColor="border" rounded="xl" bg="bg" boxShadow="4px 4px 0 0 var(--chakra-colors-border)">
        <div>
          <Heading size="lg">Conectar ao Episodic MCP</Heading>
          <Text mt={2} color="fg.muted">Entre com a conta Google que você usa no Episodic. Depois da autenticação, esta janela retornará automaticamente ao seu cliente MCP.</Text>
          <Text mt={2} fontFamily="mono" fontSize="sm">{oauth?.scope || "episodic:read"}</Text>
        </div>
        {oauth ? (
          <GoogleButton onSuccess={(credential) => void finishGoogleLogin(credential)} onError={() => setError("Não foi possível entrar com o Google. Tente novamente.")} />
        ) : <Text role="alert" color="red.600">Solicitação de autorização MCP inválida ou incompleta. Reinicie a conexão pelo cliente MCP.</Text>}
        {error ? <Text role="alert" color="red.600" fontSize="sm">{error}</Text> : null}
      </VStack>
    </Center>
  )
}

export default function McpConnectPage() {
  return <Suspense fallback={<Center minH="100vh"><Spinner /></Center>}><McpConnectContent /></Suspense>
}
