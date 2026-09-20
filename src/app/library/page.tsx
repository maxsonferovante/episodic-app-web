"use client"

import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Box,
  Button,
  Center,
  Container,
  Flex,
  Heading,
  Icon,
  IconButton,
  SimpleGrid,
  Spinner,
  Stack,
  Tabs,
  Text,
} from "@chakra-ui/react"
import { FiTrash2, FiHeart } from "react-icons/fi"
import { ProtectedLayout } from "@/components/protected-layout"
import { SeriesCard } from "@/components/series-card"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { LibraryStatusFilter } from "@/components/library-status-filter"
import { getLibrary, removeFromLibrary, setLibraryFavorite } from "@/lib/api"
import { ALL_STATUSES, SERIES_STATUS_FILTERS, UNKNOWN_STATUS } from "@/lib/constants"
import type { LibraryCounts, LibraryItem } from "@/lib/types"

const VALID_FILTERS = new Set(SERIES_STATUS_FILTERS.map((option) => option.value))

/** Cards fetched per page from the API. */
const PAGE_SIZE = 24
const INVALID_CURSOR = "INVALID_CURSOR"

type LibraryTab = "favorites" | "all"

/** Backend nests the code under `error`; be liberal in what we accept. */
function isInvalidCursor(e: unknown): boolean {
  if (typeof e !== "object" || e === null) return false
  const root = e as { code?: unknown; error?: unknown }
  if (root.code === INVALID_CURSOR) return true
  const nested = root.error as { code?: unknown } | undefined
  return nested?.code === INVALID_CURSOR
}

function LibraryContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [items, setItems] = useState<LibraryItem[]>([])
  const [counts, setCounts] = useState<LibraryCounts | null>(null)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [initialLoading, setInitialLoading] = useState(true)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<string | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  // URL is the source of truth for both tab and status, so reloads and the
  // browser back/forward buttons keep the view. Favorites is the default tab.
  const paramTab = searchParams.get("tab")
  const tab: LibraryTab = paramTab === "all" ? "all" : "favorites"
  const paramStatus = searchParams.get("status")
  const statusFilter =
    paramStatus && VALID_FILTERS.has(paramStatus) ? paramStatus : ALL_STATUSES

  const loadFirstPage = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getLibrary({
        status: statusFilter,
        favorite: tab === "favorites",
        limit: PAGE_SIZE,
      })
      setItems(data.items)
      setNextCursor(data.nextCursor)
      if (data.counts) setCounts(data.counts)
    } catch {
      setItems([])
      setNextCursor(null)
    } finally {
      setLoading(false)
      setInitialLoading(false)
    }
  }, [statusFilter, tab])

  useEffect(() => {
    // Deferred so the effect doesn't call setState synchronously
    // (react-hooks/set-state-in-effect).
    const id = setTimeout(loadFirstPage, 0)
    return () => clearTimeout(id)
  }, [loadFirstPage])

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !nextCursor) return
    setLoadingMore(true)
    try {
      const data = await getLibrary({
        status: statusFilter,
        favorite: tab === "favorites",
        cursor: nextCursor,
        limit: PAGE_SIZE,
      })
      setItems((prev) => [...prev, ...data.items])
      setNextCursor(data.nextCursor)
      if (data.counts) setCounts(data.counts)
    } catch (e) {
      // Cursor key rotated (or a stale token): restart from page one once
      // instead of dead-ending the infinite scroll.
      if (isInvalidCursor(e)) {
        loadFirstPage()
      } else {
        setNextCursor(null)
      }
    } finally {
      setLoadingMore(false)
    }
  }, [loading, loadingMore, nextCursor, statusFilter, tab, loadFirstPage])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore()
      },
      { threshold: 0.1 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loadMore])

  const handleTabChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value === "favorites") {
      params.delete("tab")
    } else {
      params.set("tab", value)
    }
    const query = params.toString()
    router.replace(query ? `/library?${query}` : "/library", { scroll: false })
  }

  const handleFilterChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value === ALL_STATUSES) {
      params.delete("status")
    } else {
      params.set("status", value)
    }
    const query = params.toString()
    router.replace(query ? `/library?${query}` : "/library", { scroll: false })
  }

  const handleToggleFavorite = async (seriesId: string, currentlyFavorite: boolean) => {
    const next = !currentlyFavorite
    const delta = next ? 1 : -1
    // Un-favoriting inside the Favorites tab drops the card immediately.
    const removeFromList = !next && tab === "favorites"
    setItems((prev) =>
      removeFromList
        ? prev.filter((item) => item.seriesId !== seriesId)
        : prev.map((item) =>
            item.seriesId === seriesId ? { ...item, favorite: next } : item,
          ),
    )
    setCounts((prev) =>
      prev ? { ...prev, favorites: Math.max(0, prev.favorites + delta) } : prev,
    )
    try {
      await setLibraryFavorite(seriesId, next)
    } catch {
      // Revert by reloading: the optimistic edit may have removed a card.
      setCounts((prev) =>
        prev ? { ...prev, favorites: Math.max(0, prev.favorites - delta) } : prev,
      )
      loadFirstPage()
    }
  }

  const handleConfirmRemove = async () => {
    if (!removeTarget) return
    const removed = items.find((item) => item.seriesId === removeTarget)
    try {
      await removeFromLibrary(removeTarget)
      setItems((prev) => prev.filter((i) => i.seriesId !== removeTarget))
      setCounts((prev) => {
        if (!prev) return prev
        const next: LibraryCounts = { ...prev, all: Math.max(0, prev.all - 1) }
        if (removed?.favorite) {
          next.favorites = Math.max(0, next.favorites - 1)
        }
        const key = removed?.status ?? UNKNOWN_STATUS
        next[key] = Math.max(0, (next[key] ?? 0) - 1)
        return next
      })
    } catch {}
    setRemoveTarget(null)
  }

  const targetItem = items.find((i) => i.seriesId === removeTarget)

  const total =
    tab === "favorites"
      ? counts?.favorites
      : statusFilter !== ALL_STATUSES
        ? counts?.[statusFilter]
        : counts?.all

  const renderCard = (item: LibraryItem) => (
    <Box key={item.id} position="relative">
      <Link href={`/series/${item.tmdbId}`} style={{ textDecoration: "none" }}>
        <SeriesCard
          id={String(item.tmdbId)}
          name={item.name}
          posterPath={item.posterPath}
          firstAirDate={item.firstAirDate}
          status={item.status}
          progress={item.percentage ?? 0}
          footerLeft={
            <Text fontSize="xs" color="fg.muted">
              {item.watchedEpisodes ?? 0} of {item.totalEpisodes ?? 0} episodes watched
            </Text>
          }
          footerRight={
            <Text fontSize="xs" fontWeight="semibold" color="fg">
              {item.percentage ?? 0}%
            </Text>
          }
        />
      </Link>
      <IconButton
        position="absolute"
        top={2}
        left={2}
        size="xs"
        colorPalette="red"
        variant={item.favorite ? "solid" : "outline"}
        zIndex={10}
        aria-label={item.favorite ? "Remove from favorites" : "Add to favorites"}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          handleToggleFavorite(item.seriesId, !!item.favorite)
        }}
      >
        <Icon as={FiHeart} fill={item.favorite ? "currentColor" : "none"} />
      </IconButton>
      <IconButton
        position="absolute"
        top={2}
        right={2}
        size="xs"
        colorPalette="red"
        variant="solid"
        zIndex={10}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setRemoveTarget(item.seriesId)
        }}
      >
        <FiTrash2 />
      </IconButton>
    </Box>
  )

  const emptyState = () => {
    if (statusFilter === ALL_STATUSES) {
      if (tab === "favorites") {
        return (
          <Text color="fg.muted">
            No favorites yet. Tap the heart on a series to add it here.
          </Text>
        )
      }
      if ((counts?.all ?? 0) === 0) {
        return (
          <Text color="fg.muted">
            Your library is empty. Search for a series to get started.
          </Text>
        )
      }
    }
    return (
      <Stack gap={3} align="center">
        <Text color="fg.muted">No series match this filter.</Text>
        <Button size="sm" variant="outline" onClick={() => handleFilterChange(ALL_STATUSES)}>
          Clear filter
        </Button>
      </Stack>
    )
  }

  const gridContent = loading ? (
    <Center py={20}>
      <Spinner size="lg" />
    </Center>
  ) : items.length === 0 ? (
    <Box py={20} textAlign="center">
      {emptyState()}
    </Box>
  ) : (
    <>
      <SimpleGrid columns={{ base: 2, sm: 3, md: 4, xl: 5 }} gap={4}>
        {items.map(renderCard)}
      </SimpleGrid>
      <div ref={sentinelRef} />
      {loadingMore && (
        <Center py={6}>
          <Spinner size="sm" />
        </Center>
      )}
    </>
  )

  return (
    <Container maxW="7xl" py={8} px={{ base: 4, md: 6 }}>
      <Stack gap={6}>
        <Heading size="lg">My Library</Heading>

        {initialLoading ? (
          <Center py={20}>
            <Spinner size="lg" />
          </Center>
        ) : (
          <Tabs.Root
            value={tab}
            onValueChange={(e) => handleTabChange(e.value)}
            variant="plain"
            lazyMount
            unmountOnExit
          >
            <Tabs.List
              bg="bg.muted"
              rounded="xl"
              p="1"
              borderWidth="2.5px"
              borderColor="border"
              boxShadow="3px 3px 0 0 var(--chakra-colors-border)"
              w="fit-content"
            >
              <Tabs.Trigger value="favorites" fontWeight="bold">
                <Icon as={FiHeart} fill={tab === "favorites" ? "currentColor" : "none"} />
                Favorites ({counts?.favorites ?? 0})
              </Tabs.Trigger>
              <Tabs.Trigger value="all" fontWeight="bold">
                All series ({counts?.all ?? 0})
              </Tabs.Trigger>
              <Tabs.Indicator rounded="lg" bg="bg" boxShadow="2px 2px 0 0 var(--chakra-colors-border)" />
            </Tabs.List>

            <Flex direction={{ base: "column", lg: "row" }} gap={6} align="flex-start" mt={6}>
              <Box flex={1} w="full">
                <Tabs.Content value="favorites">{gridContent}</Tabs.Content>
                <Tabs.Content value="all">{gridContent}</Tabs.Content>
              </Box>

              <Box
                as="aside"
                w={{ base: "full", lg: "260px" }}
                flexShrink={0}
                position={{ lg: "sticky" }}
                top={{ lg: "96px" }}
              >
                <Box
                  borderWidth="2.5px"
                  borderColor="border"
                  rounded="xl"
                  bg="bg"
                  boxShadow="3px 3px 0 0 var(--chakra-colors-border)"
                  p={4}
                >
                  <Stack gap={3}>
                    <Text fontSize="sm" fontWeight="semibold" color="fg">
                      Status
                    </Text>
                    <LibraryStatusFilter
                      value={statusFilter}
                      onChange={handleFilterChange}
                      counts={counts ?? {}}
                    />
                    <Text fontSize="xs" color="fg.muted">
                      Showing {items.length} of {total ?? items.length} series
                    </Text>
                  </Stack>
                </Box>
              </Box>
            </Flex>
          </Tabs.Root>
        )}
      </Stack>

      <ConfirmDialog
        open={!!removeTarget}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null)
        }}
        title="Remove from Library"
        description={`Are you sure you want to remove "${targetItem?.name}" from your library? Your progress will be lost.`}
        confirmLabel="Remove"
        onConfirm={handleConfirmRemove}
      />
    </Container>
  )
}

export default function LibraryPage() {
  return (
    <ProtectedLayout>
      <Suspense
        fallback={
          <Center py={20}>
            <Spinner size="lg" />
          </Center>
        }
      >
        <LibraryContent />
      </Suspense>
    </ProtectedLayout>
  )
}
