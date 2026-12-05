"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  Box,
  Container,
  Heading,
  Input,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
  Button,
  Flex,
} from "@chakra-ui/react"
import { ProtectedLayout } from "@/components/protected-layout"
import { SeriesCard } from "@/components/series-card"
import { searchSeries, addToLibrary, getHistory } from "@/lib/api"
import type { SeriesSummary, HistoryItem } from "@/lib/types"

export default function SearchPage() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SeriesSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [libraryIds, setLibraryIds] = useState<Set<string>>(new Set())
  const [recentHistory, setRecentHistory] = useState<HistoryItem[]>([])
  const [searchError, setSearchError] = useState(false)
  const [historyError, setHistoryError] = useState(false)
  const [addError, setAddError] = useState(false)

  useEffect(() => {
    getHistory(undefined, 10)
      .then((data) => setRecentHistory(data.items ?? []))
      .catch(() => setHistoryError(true))
  }, [])

  const doSearch = useCallback(async (q: string, p: number) => {
    if (!q.trim()) {
      setResults([])
      setTotalPages(0)
      setSearchError(false)
      return
    }
    setLoading(true)
    setSearchError(false)
    try {
      const data = await searchSeries(q, p)
      setResults(data.items)
      setTotalPages(data.pagination.totalPages)
    } catch {
      setResults([])
      setSearchError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1)
      doSearch(query, 1)
    }, 400)
    return () => clearTimeout(timer)
  }, [query, doSearch])

  const handleAdd = async (series: SeriesSummary) => {
    setAddError(false)
    try {
      await addToLibrary(series.id, {
        name: series.name,
        posterPath: series.posterPath,
        firstAirDate: series.firstAirDate,
      })
      setLibraryIds((prev) => new Set([...prev, series.id]))
    } catch {
      setAddError(true)
    }
  }

  return (
    <ProtectedLayout>
      <Container maxW="7xl" py={8} px={{ base: 4, md: 6 }}>
        <Stack gap={6}>
          <Heading size="lg">Buscar séries</Heading>
          <Input
            aria-label="Buscar séries"
            placeholder="Digite o nome de uma série..."
            size="lg"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {loading ? (
            <Box py={10} textAlign="center" role="status" aria-live="polite">
              <Text fontSize="sm" color="fg.muted" mb={3}>Buscando séries…</Text>
              <Spinner />
            </Box>
          ) : searchError ? (
            <Box py={10} textAlign="center" role="alert">
              <Stack align="center" gap={3}>
                <Text color="fg.muted">Não foi possível concluir a busca. Verifique sua conexão e tente novamente.</Text>
                <Button size="sm" variant="outline" onClick={() => doSearch(query, page)}>
                  Tentar novamente
                </Button>
              </Stack>
            </Box>
          ) : results.length > 0 ? (
            <>
              {addError && (
                <Text role="alert" color="fg.error">
                  Não foi possível adicionar a série. Tente novamente.
                </Text>
              )}
              <SimpleGrid columns={{ base: 2, sm: 3, md: 4, lg: 5 }} gap={4}>
                {results.map((series) => {
                  const inLibrary = series.inLibrary || libraryIds.has(series.id)
                  return (
                    <SeriesCard
                      key={series.id}
                      id={series.id}
                      name={series.name}
                      posterPath={series.posterPath}
                      firstAirDate={series.firstAirDate}
                      variant="search"
                      onAdd={
                        !inLibrary
                          ? () => handleAdd(series)
                          : undefined
                      }
                    />
                  )
                })}
              </SimpleGrid>

              {totalPages > 1 && (
                <Flex justifyContent="center" gap={2} mt={4}>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const p = Math.max(1, page - 1)
                      setPage(p)
                      doSearch(query, p)
                    }}
                    disabled={page <= 1}
                  >
                    Anterior
                  </Button>
                  <Text alignSelf="center" fontSize="sm" px={3}>
                    Página {page} de {totalPages}
                  </Text>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const p = Math.min(totalPages, page + 1)
                      setPage(p)
                      doSearch(query, p)
                    }}
                    disabled={page >= totalPages}
                  >
                    Próxima
                  </Button>
                </Flex>
              )}
            </>
          ) : query.trim() ? (
            <Box py={10} textAlign="center">
                    <Text color="fg.muted">Nenhuma série encontrada para “{query}”.</Text>
                    <Button size="sm" variant="outline" onClick={() => setQuery("")}>Limpar busca</Button>
            </Box>
          ) : recentHistory.length > 0 ? (
            <Box>
              <Flex align="center" gap={2} mb={4}>
                <Box w={1.5} h={3} bg="accent" rounded="full" />
                <Heading size="sm" textTransform="uppercase" letterSpacing="wider" color="fg.muted">
                  Histórico recente ({recentHistory.length})
                </Heading>
              </Flex>
              <Stack gap={3}>
                {recentHistory.map((item, i) => (
                  <Link
                    key={i}
                    href={`/series/${item.series.id}/episodes/${item.episode.seasonNumber}-${item.episode.episodeNumber}`}
                    style={{ textDecoration: "none" }}
                  >
                    <Flex
                      p={4} rounded="xl" borderWidth="2.5px" borderColor="border" bg="bg"
                      align="center" gap={4} boxShadow="2px 2px 0 0 var(--chakra-colors-border)"
                      _hover={{ boxShadow: "3px 3px 0 0 var(--chakra-colors-border)", transform: "translate(-1px, -1px)" }}
                      _focusVisible={{ outline: "2px solid", outlineColor: "accent", outlineOffset: "2px" }}
                      transition="transform 120ms ease, box-shadow 120ms ease"
                    >
                      <Box flex={1} minW={0}>
                        <Text fontWeight="semibold" fontSize="sm" truncate>{item.series.name}</Text>
                        <Text fontSize="xs" color="fg.muted">
                          T{item.episode.seasonNumber}E{item.episode.episodeNumber}
                          {item.episode.name ? ` — ${item.episode.name}` : ""}
                        </Text>
                      </Box>
                      <Text fontSize="xs" color="fg.muted" whiteSpace="nowrap">
                        {new Date(item.watchedAt).toLocaleDateString("pt-BR")}
                      </Text>
                    </Flex>
                  </Link>
                ))}
              </Stack>
            </Box>
          ) : (
            <Box py={10} textAlign="center">
              {historyError ? (
                <Text role="status" color="fg.muted">Digite acima para buscar séries. O histórico recente não pôde ser carregado.</Text>
              ) : (
                <Text color="fg.muted">Digite acima para buscar séries.</Text>
              )}
            </Box>
          )}
        </Stack>
      </Container>
    </ProtectedLayout>
  )
}
