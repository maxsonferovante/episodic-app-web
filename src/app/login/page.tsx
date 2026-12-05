"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState, Suspense } from "react"
import {
  Box,
  Center,
  Heading,
  Text,
  VStack,
  Spinner,
  Button,
  Icon,
  Flex,
  Grid,
  Badge,
  HStack,
  Link,
} from "@chakra-ui/react"
import { GoogleButton } from "@/components/google-button"
import { DevCredit } from "@/components/dev-credit"
import { useAuth } from "@/contexts/auth-context"
import { FiTv, FiClock, FiBookOpen, FiStar, FiChevronDown, FiAlertCircle } from "react-icons/fi"

const faqItems = [
  {
    q: "Como funciona o acompanhamento",
    a: "Busque suas séries favoritas, adicione-as à biblioteca e marque os episódios assistidos. O app calcula seu progresso e sugere o próximo episódio automaticamente.",
  },
  {
    q: "Privacidade dos dados",
    a: "Usamos o Google OAuth para identificar você e associar seu progresso. Não compartilhamos seus dados com terceiros.",
  },
]

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Box borderBottomWidth="1px" borderColor="border.subtle" pt={2}>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(!open)}
        w="full"
        justifyContent="space-between"
        fontWeight="semibold"
        fontSize="xs"
        px={0}
      >
        {q}
        <Icon
          as={FiChevronDown}
          transform={open ? "rotate(180deg)" : "none"}
          transition="transform 0.2s"
        />
      </Button>
      {open && (
        <Text fontSize="xs" color="fg.muted" py={2} pr={4}>
          {a}
        </Text>
      )}
    </Box>
  )
}

/** Shown when the session middleware redirected here after a failed renewal. */
function ExpiredNotice() {
  const params = useSearchParams()
  if (params.get("expired") !== "1") return null
  return (
    <Flex
      w="full"
      gap={2}
      align="center"
      p={3}
      rounded="lg"
      bg="amber.50"
      borderWidth="1px"
      borderColor="amber.200"
    >
      <Icon as={FiAlertCircle} color="amber.600" flexShrink={0} />
      <Text fontSize="xs" fontWeight="semibold" color="amber.800">
        Sua sessão expirou. Entre novamente para ver seus dados.
      </Text>
    </Flex>
  )
}

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const [loginError, setLoginError] = useState(false)

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/")
    }
  }, [isAuthenticated, isLoading, router])

  if (isLoading) {
    return (
      <Center minH="100vh">
        <Spinner size="lg" />
      </Center>
    )
  }

  if (isAuthenticated) return null

  return (
    <Box minH="100vh" bg="bg.subtle">
      <Flex
        direction="column"
        justify="center"
        gap={{ base: 8, md: 10 }}
        maxW="5xl"
        mx="auto"
        px={{ base: 6, md: 10 }}
        py={{ base: 12, md: 16 }}
        minH="100vh"
      >
        {/* Header (above both columns) */}
        <VStack align="start" gap={2}>
          <Heading size="3xl" letterSpacing="tight">
            <Text as="span" color="fg">Epi</Text>
            <Text as="span" color="accent">sodic</Text>
          </Heading>
          <Text color="fg.muted" fontSize="sm" fontWeight="medium">
            Acompanhe o progresso das suas séries
          </Text>
        </VStack>

        {/* Equal-height columns — the two cards align top and bottom */}
        <Grid
          templateColumns={{ base: "1fr", md: "1fr 1fr" }}
          gap={{ base: 8, md: 10 }}
          alignItems="stretch"
        >
          {/* Presentation card */}
          <Box
            p={6}
            rounded="xl"
            borderWidth="2.5px"
            borderColor="border"
            bg="bg"
            boxShadow="3px 3px 0 0 var(--chakra-colors-border)"
            h="full"
            display="flex"
            flexDirection="column"
          >
            <Text fontSize="sm" fontWeight="semibold" mb={3}>
              Seu catálogo pessoal de séries, organizado e sempre atualizado.
            </Text>
            <VStack align="start" gap={3} mt={4}>
              {[
                { icon: FiTv, text: "Busque séries no catálogo" },
                { icon: FiBookOpen, text: "Adicione à sua biblioteca" },
                { icon: FiClock, text: "Marque episódios assistidos" },
                { icon: FiStar, text: "Acompanhe o progresso por temporada e série" },
              ].map(({ icon, text }) => (
                <Flex key={text} gap={2} align="center" fontSize="xs" color="fg.muted">
                  <Icon as={icon} color="fg.accent" />
                  <Text>{text}</Text>
                </Flex>
              ))}
            </VStack>

            <Box mt="auto" pt={4} borderTopWidth="1px" borderColor="border.subtle">
              {faqItems.map((item) => (
                <FaqItem key={item.q} {...item} />
              ))}
            </Box>
          </Box>

          {/* Login card */}
          <Flex
            bg="bg"
            rounded="xl"
            boxShadow="4px 4px 0 0 var(--chakra-colors-border)"
            borderWidth="2.5px"
            borderColor="border"
            overflow="hidden"
            direction="column"
            h="full"
          >
            <Box h={1.5} w="full" bg="accent" />
            <VStack flex={1} justify="center" p={8} gap={6}>
              <Center
                w={14}
                h={14}
                rounded="full"
                bg="bg.muted"
                borderWidth="2.5px"
                borderColor="border"
                shadow="sm"
              >
                <Icon as={FiTv} boxSize={6} color="fg.accent" />
              </Center>
              <VStack gap={1}>
                <Heading size="lg">Entrar</Heading>
                <Text fontSize="xs" color="fg.muted">
                  Entre com sua conta Google para continuar.
                </Text>
              </VStack>
              <Suspense fallback={null}>
                <ExpiredNotice />
              </Suspense>
              <Box w="full">
                {loginError && <Text role="alert" color="fg.error" fontSize="sm" mb={3}>Não foi possível entrar com o Google. Tente novamente.</Text>}
                <GoogleButton
                  onSuccess={(credential) => {
                    login(credential).then(() => {
                      router.push("/")
                    }).catch(() => setLoginError(true))
                  }}
                  onError={() => setLoginError(true)}
                />
              </Box>
              <VStack gap={2} pt={1}>
                <Text fontSize="xs" color="fg.muted" fontFamily="mono">
                  Episodic
                </Text>
                <DevCredit size="md" />
                <HStack gap={3} fontSize="xs" color="fg.muted">
                  <Link href="/privacy-policy" _hover={{ color: "fg" }} transition="color">
                    Privacidade
                  </Link>
                  <Text as="span">·</Text>
                  <Link href="/terms-of-use" _hover={{ color: "fg" }} transition="color">
                    Termos de uso
                  </Link>
                </HStack>
              </VStack>
            </VStack>
          </Flex>

          {/* Badge under the left column */}
          <Badge
            gridColumn={{ md: "1" }}
            justifySelf="flex-start"
            alignSelf="start"
            colorPalette="green"
            variant="subtle"
            fontSize="xs"
          >
            ✓ Biblioteca ilimitada · Progresso automático
          </Badge>
        </Grid>
      </Flex>
    </Box>
  )
}
