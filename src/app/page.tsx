"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Box,
  Container,
  Heading,
  Text,
  Stack,
  Badge,
  Spinner,
  Center,
  VStack,
  SimpleGrid,
  Flex,
  Button,
  Icon,
  Image,
  Input,
} from "@chakra-ui/react"
import { FiPlus, FiSearch, FiChevronRight } from "react-icons/fi"
import { ProtectedLayout } from "@/components/protected-layout"
import { getHistory, getLibrary, getReleases } from "@/lib/api"
import type { HistoryItem, LibraryItem, UpcomingItem } from "@/lib/types"

const IMG_BASE = "https://image.tmdb.org/t/p/w500"

type ReleasesMode = "week" | "month" | "3months" | "pick"

function toISODate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${d.getFullYear()}-${m}-${day}`
}

function monthRange(month: string): [string, string] {
  const [y, m] = month.split("-").map(Number)
  const from = `${month}-01`
  const to =
    m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`
  return [from, to]
}

function localDate(airDate: string): Date {
  const [year, month, day] = airDate.split("-").map(Number)
  return new Date(year, month - 1, day)
}

function dayLabel(airDate: string): string {
  return localDate(airDate).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })
}

function shortDate(airDate: string): string {
  return localDate(airDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
}

export default function HomePage() {
  const router = useRouter()

  // Releases view mode (library series only). The backend serves any
  // [from, to) window; the modes below just pick the bounds.
  const [mode, setMode] = useState<ReleasesMode>("week")
  const [pickedMonth, setPickedMonth] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
  })
  const [releases, setReleases] = useState<UpcomingItem[] | null>(null)
  const [releasesLoading, setReleasesLoading] = useState(true)
  const [releasesError, setReleasesError] = useState(false)
  const [releaseAttempt, setReleaseAttempt] = useState(0)
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([])
  const [recentHistory, setRecentHistory] = useState<HistoryItem | null>(null)
  const [libraryLoading, setLibraryLoading] = useState(true)
  const [libraryError, setLibraryError] = useState(false)
  const [dashboardAttempt, setDashboardAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setLibraryLoading(true)
    setLibraryError(false)
    Promise.all([getLibrary({ limit: 4, favorite: false }), getHistory(undefined, 8)])
      .then(([library, history]) => {
        if (!active) return
        setLibraryItems(library.items)
        setRecentHistory(history.items.find((item) => item.eventType === "MARK_WATCHED") ?? null)
      })
      .catch(() => { if (active) setLibraryError(true) })
      .finally(() => { if (active) setLibraryLoading(false) })
    return () => { active = false }
  }, [dashboardAttempt])

  useEffect(() => {
    const now = new Date()
    const today = toISODate(now)
    let from = today
    let to = today
    if (mode === "week") {
      to = toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7))
    } else if (mode === "month") {
      const [y, m] = today.slice(0, 7).split("-").map(Number)
      from = `${today.slice(0, 7)}-01`
      to = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`
    } else if (mode === "3months") {
      to = toISODate(new Date(now.getFullYear(), now.getMonth() + 3, now.getDate()))
    } else {
      ;[from, to] = monthRange(pickedMonth)
    }
    let active = true
    setReleasesLoading(true)
    setReleasesError(false)
    getReleases(from, to)
      .then((res) => { if (active) setReleases(res.items) })
      .catch(() => {
        if (active) { setReleases(null); setReleasesError(true) }
      })
      .finally(() => { if (active) setReleasesLoading(false) })
    return () => { active = false }
  }, [mode, pickedMonth, releaseAttempt])

  // Items arrive sorted by air date — group consecutive ones per day.
  const releaseGroups: { date: string; weekday: string; items: UpcomingItem[] }[] = []
  for (const item of releases ?? []) {
    const last = releaseGroups[releaseGroups.length - 1]
    if (last && last.date === item.airDate) {
      last.items.push(item)
    } else {
      releaseGroups.push({ date: item.airDate, weekday: item.weekday, items: [item] })
    }
  }

  const modeButton = (value: ReleasesMode, label: string) => {
    const isActive = mode === value
    return (
      <Button
        key={value}
        size="sm"
        flexShrink={0}
        rounded="full"
        px={4}
        fontWeight="semibold"
        variant={isActive ? "outline" : "ghost"}
        bg={isActive ? "bg" : undefined}
        color={isActive ? "fg" : "fg.muted"}
        borderColor="border.subtle"
        shadow={isActive ? "xs" : "none"}
        _hover={{ color: "fg" }}
        onClick={() => {
          if (value !== mode) {
            setReleasesLoading(true)
            setReleasesError(false)
            setMode(value)
          }
        }}
      >
        {label}
      </Button>
    )
  }

  return (
    <ProtectedLayout>
      <Container maxW="7xl" py={8} px={{ base: 4, md: 6 }}>
        <Stack gap={10}>
            {/* Greeting + Action Buttons */}
            <Flex
              direction={{ base: "column", md: "row" }}
              align={{ base: "start", md: "center" }}
              justify="space-between"
              gap={6}
              bg="bg"
              p={{ base: 6, md: 8 }}
              rounded="xl"
              borderWidth="2.5px"
              borderColor="border"
              boxShadow="3px 3px 0 0 var(--chakra-colors-border)"
            >
              <Box>
                <Heading size="2xl" letterSpacing="tight">
                  Bem-vindo de volta!
                </Heading>
                <Text color="fg.muted" fontSize="sm" mt={1}>
                  Acompanhe suas séries e continue de onde parou.
                </Text>
              </Box>

              <Flex gap={3} wrap="wrap">
                <Button
                  colorPalette="gray"
                  rounded="full"
                  gap={1.5}
                  fontWeight="bold"
                  fontSize="sm"
                  onClick={() => router.push("/search")}
                >
                  <Icon as={FiPlus} />
                  Adicionar série
                </Button>
                <Button
                  variant="outline"
                  rounded="full"
                  gap={1.5}
                  fontWeight="bold"
                  fontSize="sm"
                  onClick={() => router.push("/library")}
                >
                  <Icon as={FiSearch} color="fg.accent" />
                  Minha biblioteca
                </Button>
              </Flex>
            </Flex>

            <Box>
              <Flex align="center" justify="space-between" gap={3} mb={4} wrap="wrap">
                <Box><Heading size="lg">Continue de onde parou</Heading><Text color="fg.muted" fontSize="sm" mt={1}>Seu progresso recente e sua biblioteca.</Text></Box>
                <Button asChild variant="outline" rounded="full" size="sm"><Link href="/library">Ver biblioteca</Link></Button>
              </Flex>
              {libraryLoading ? <Center py={8}><Stack align="center"><Spinner /><Text role="status" color="fg.muted">Carregando seu progresso…</Text></Stack></Center> : libraryError ? (
                <Flex p={5} borderWidth="2px" borderColor="border" rounded="xl" bg="bg" align="center" justify="space-between" gap={4} wrap="wrap"><Text role="alert">Não foi possível carregar sua biblioteca e seu histórico.</Text><Button size="sm" variant="outline" onClick={() => setDashboardAttempt((n) => n + 1)}>Tentar novamente</Button></Flex>
              ) : libraryItems.length === 0 ? (
                <Flex p={6} borderWidth="2.5px" borderColor="border" rounded="xl" bg="bg" align="center" justify="space-between" gap={4} wrap="wrap" boxShadow="3px 3px 0 0 var(--chakra-colors-border)"><Box><Text fontWeight="bold">Sua biblioteca está vazia</Text><Text color="fg.muted" fontSize="sm">Adicione séries para acompanhar episódios e lançamentos.</Text></Box><Button asChild rounded="full" colorPalette="gray"><Link href="/search"><Icon as={FiSearch} />Buscar séries</Link></Button></Flex>
              ) : (
                <Stack gap={4}>
                  {recentHistory && <Link href={`/series/${recentHistory.series.id}`} style={{ textDecoration: "none" }}><Flex p={4} borderWidth="2.5px" borderColor="border" rounded="xl" bg="bg" align="center" justify="space-between" gap={4} boxShadow="3px 3px 0 0 var(--chakra-colors-border)" _hover={{ transform: "translate(-1px,-1px)" }}><Box><Text fontSize="xs" color="fg.muted" textTransform="uppercase" fontWeight="bold">Último episódio marcado</Text><Text fontWeight="bold">{recentHistory.series.name}</Text><Text color="fg.muted" fontSize="sm">T{recentHistory.episode.seasonNumber} · Ep. {recentHistory.episode.episodeNumber}{recentHistory.episode.name ? ` — ${recentHistory.episode.name}` : ""}</Text></Box><Icon as={FiChevronRight} /></Flex></Link>}
                  <SimpleGrid columns={{ base: 1, sm: 2 }} gap={3}>{libraryItems.slice(0, 4).map((item) => {
                    const watched = Math.max(0, item.watchedEpisodes ?? 0)
                    const total = item.totalEpisodes ?? 0
                    const valid = total > 0 && watched <= total && Number.isFinite(item.percentage)
                    return <Link key={item.id} href={`/series/${item.tmdbId}`} style={{ textDecoration: "none" }}><Flex p={4} borderWidth="2px" borderColor="border" rounded="lg" bg="bg" justify="space-between" align="center" gap={3}><Box minW={0}><Text fontWeight="semibold" truncate>{item.name}</Text><Text fontSize="xs" color="fg.muted">{valid ? `${watched} de ${total} episódios · ${item.percentage}%` : `${watched} episódios marcados`}</Text></Box><Icon as={FiChevronRight} flexShrink={0} /></Flex></Link>
                  })}</SimpleGrid>
                </Stack>
              )}
            </Box>

            {/* Upcoming releases (library series only) */}
            <Box>
              <Flex align="center" gap={2} mb={4} wrap="wrap">
                <Box w={1.5} h={3} bg="accent.subtle" rounded="full" />
                <Heading size="sm" textTransform="uppercase" letterSpacing="wider" color="fg.muted">
                  Próximos episódios ({releases?.length ?? 0})
                </Heading>
              </Flex>
              <Flex
                gap={1}
                p={1.5}
                mb={4}
                bg="bg.muted"
                rounded="full"
                borderWidth="1px"
                borderColor="border.subtle"
                overflowX="auto"
                alignItems="center"
                css={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}
              >
                {modeButton("week", "Esta semana")}
                {modeButton("month", "Este mês")}
                {modeButton("3months", "Próximos 3 meses")}
                <Input
                  type="month"
                  size="sm"
                  value={pickedMonth}
                  onChange={(e) => {
                    if (e.target.value) {
                      setReleasesLoading(true)
                      setReleasesError(false)
                      setPickedMonth(e.target.value)
                      setMode("pick")
                    }
                  }}
                  maxW={44}
                  rounded="full"
                  borderColor={mode === "pick" ? "border.emphasis" : "border.subtle"}
                  color="fg.muted"
                  fontSize="xs"
                  fontWeight="semibold"
                  flexShrink={0}
                  aria-label="Escolher mês"
                />
              </Flex>
              {releasesLoading ? (
                <Center py={10}>
                  <Spinner />
                </Center>
              ) : releasesError ? (
                <Center py={10}>
                  <Text color="fg.muted" fontSize="sm">
                    Não foi possível carregar os próximos episódios.
                  </Text>
                  <Button size="sm" variant="outline" mt={3} onClick={() => setReleaseAttempt((n) => n + 1)}>Tentar novamente</Button>
                </Center>
              ) : releaseGroups.length === 0 ? (
                <Center py={10}>
                  <Text color="fg.muted" fontSize="sm">
                    Nenhum episódio previsto neste período.
                  </Text>
                </Center>
              ) : (
                <Stack gap={6}>
                  {releaseGroups.map((group) => (
                    <Box key={group.date}>
                      <Text fontSize="xs" fontWeight="bold" color="fg.muted" mb={2} textTransform="uppercase" letterSpacing="wider">
                      {dayLabel(group.date)}
                      </Text>
                      <Stack gap={3}>
                        {group.items.map((item) => (
                          <Link key={`${item.series.id}-${item.episode.seasonNumber}-${item.episode.episodeNumber}`} href={`/series/${item.series.id}/episodes/${item.episode.seasonNumber}-${item.episode.episodeNumber}`} style={{ textDecoration: "none" }}>
                          <Box
                            p={4}
                            rounded="xl"
                            borderWidth="2.5px"
                            borderColor="border"
                            bg="bg"
                            position="relative"
                            overflow="hidden"
                            display="flex"
                            alignItems="center"
                            gap={4}
                            boxShadow="2px 2px 0 0 var(--chakra-colors-border)"
                            _hover={{
                              boxShadow: "3px 3px 0 0 var(--chakra-colors-border)",
                              transform: "translate(-1px, -1px)",
                            }}
                            transition="transform 120ms ease, box-shadow 120ms ease"
                            cursor="pointer"
                            _focusVisible={{ outline: "3px solid", outlineColor: "accent.solid", outlineOffset: "3px" }}
                          >
                            <Box h={1} w="full" bg="accent.subtle" position="absolute" top={0} left={0} />
                            {item.series.posterPath && (
                              <Image
                                src={`${IMG_BASE}${item.series.posterPath}`}
                                alt={item.series.name}
                                boxSize={12}
                                rounded="md"
                                objectFit="cover"
                                flexShrink={0}
                              />
                            )}
                            <Box flex={1}>
                              <Text fontWeight="semibold" fontSize="sm">
                                {item.series.name}
                              </Text>
                              <Text fontSize="xs" color="fg.muted">
                                S{item.episode.seasonNumber}E{item.episode.episodeNumber}
                                {item.episode.name ? ` — ${item.episode.name}` : ""}
                              </Text>
                            </Box>
                            <Flex align="center" gap={2}>
                              <Badge colorPalette="blue" size="sm">
                                {shortDate(item.airDate)}
                              </Badge>
                              <Icon as={FiChevronRight} color="fg.muted" />
                            </Flex>
                          </Box>
                          </Link>
                        ))}
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}
            </Box>

          </Stack>
      </Container>
    </ProtectedLayout>
  )
}
