"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Button } from "@chakra-ui/react"
import {
  Box,
  Container,
  Heading,
  Spinner,
  Stack,
  Text,
  Center,
  Badge,
  Flex,
  Icon,
} from "@chakra-ui/react"
import { FiCheck, FiX, FiChevronRight } from "react-icons/fi"
import { ProtectedLayout } from "@/components/protected-layout"
import { getHistory } from "@/lib/api"
import type { HistoryItem } from "@/lib/types"

const MARK_WATCHED = "MARK_WATCHED"
const INVALID_CURSOR = "INVALID_CURSOR"

/** Backend nests the code under `error`; be liberal in what we accept. */
function isInvalidCursor(e: unknown): boolean {
  if (typeof e !== "object" || e === null) return false
  const root = e as { code?: unknown; error?: unknown }
  if (root.code === INVALID_CURSOR) return true
  const nested = root.error as { code?: unknown } | undefined
  return nested?.code === INVALID_CURSOR
}

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [cursor, setCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [loadMoreError, setLoadMoreError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return
    setLoadingMore(true)
    setLoadMoreError(false)
    try {
      const data = await getHistory(cursor || undefined)
      setItems((prev) => [...prev, ...data.items])
      setCursor(data.nextCursor)
      setHasMore(!!data.nextCursor)
    } catch (e) {
      if (isInvalidCursor(e) && cursor) {
        // Cursor key rotated (or a stale token): restart from page one once
        // instead of dead-ending the infinite scroll.
        try {
          const data = await getHistory(undefined)
          setItems(data.items)
          setCursor(data.nextCursor)
          setHasMore(!!data.nextCursor)
        } catch {
          setLoadMoreError(true)
        }
      } else {
        setLoadMoreError(true)
      }
    } finally {
      setLoadingMore(false)
    }
  }, [cursor, loading, loadingMore, hasMore])

  useEffect(() => {
    setLoading(true)
    setLoadError(false)
    getHistory()
      .then((data) => {
        setItems(data.items)
        setCursor(data.nextCursor)
        setHasMore(!!data.nextCursor)
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false))
  }, [attempt])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadMoreError) {
          loadMore()
        }
      },
      { threshold: 0.1 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loadMore, loadMoreError])

  return (
    <ProtectedLayout>
      <Container maxW="7xl" py={8} px={{ base: 4, md: 6 }}>
        <Stack gap={6}>
          <Heading size="lg">Histórico de episódios</Heading>
          {loading ? (
            <Center py={20}>
              <Stack align="center"><Spinner size="lg" /><Text role="status" color="fg.muted">Carregando histórico…</Text></Stack>
            </Center>
          ) : loadError ? (
            <Center py={20}><Stack align="center"><Text role="alert">Não foi possível carregar seu histórico.</Text><Button variant="outline" onClick={() => setAttempt((n) => n + 1)}>Tentar novamente</Button></Stack></Center>
          ) : items.length === 0 ? (
            <Box py={20} textAlign="center">
              <Text color="fg.muted">Você ainda não marcou episódios como assistidos.</Text>
            </Box>
          ) : (
            <Stack gap={3}>
              {items.map((item, i) => {
                const marked = item.eventType === MARK_WATCHED
                return (
                  <Link key={`${item.episode.id}-${i}`} href={`/series/${item.series.id}/episodes/${item.episode.seasonNumber}-${item.episode.episodeNumber}`} style={{ textDecoration: "none" }}>
                  <Box
                    p={4}
                    rounded="xl"
                    borderWidth="2.5px"
                    borderColor="border"
                    bg="bg"
                    display="flex"
                    alignItems="center"
                    gap={4}
                    cursor="pointer"
                    boxShadow="2px 2px 0 0 var(--chakra-colors-border)"
                    _hover={{
                      boxShadow: "3px 3px 0 0 var(--chakra-colors-border)",
                      transform: "translate(-1px, -1px)",
                    }}
                    transition="transform 120ms ease, box-shadow 120ms ease"
                    _focusVisible={{ outline: "3px solid", outlineColor: "accent.solid", outlineOffset: "3px" }}
                  >
                    <Box flex={1}>
                      <Flex alignItems="center" gap={2}>
                        <Text fontWeight="medium" fontSize="sm">
                          {item.series.name}
                        </Text>
                        <Badge
                          colorPalette={marked ? "green" : "gray"}
                          size="xs"
                          variant="subtle"
                        >
                          <Flex gap={1} align="center">
                            <Icon as={marked ? FiCheck : FiX} boxSize={3} />
                            {marked ? "Assistido" : "Desmarcado"}
                          </Flex>
                        </Badge>
                      </Flex>
                      <Text fontSize="xs" color="fg.muted">
                        S{item.episode.seasonNumber}E{item.episode.episodeNumber}
                        {item.episode.name ? ` - ${item.episode.name}` : ""}
                      </Text>
                    </Box>
                    <Text fontSize="xs" color="fg.muted" whiteSpace="nowrap">
                      {new Date(item.watchedAt).toLocaleDateString("pt-BR")} {new Date(item.watchedAt).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                    <Icon as={FiChevronRight} color="fg.muted" flexShrink={0} />
                  </Box>
                  </Link>
                )
              })}
              <div ref={sentinelRef} />
              {loadingMore && (
                <Center py={4}>
                  <Stack align="center"><Spinner size="sm" /><Text role="status" fontSize="sm">Carregando mais episódios…</Text></Stack>
                </Center>
              )}
              {loadMoreError && <Center><Button size="sm" variant="outline" onClick={loadMore}>Não foi possível carregar mais. Tentar novamente</Button></Center>}
            </Stack>
          )}
        </Stack>
      </Container>
    </ProtectedLayout>
  )
}
