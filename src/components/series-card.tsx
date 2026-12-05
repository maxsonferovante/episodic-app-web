"use client"

import Link from "next/link"
import {
  Badge,
  Box,
  Flex,
  Text,
  Image,
  Button,
  Icon,
  Progress,
} from "@chakra-ui/react"
import { FiPlus, FiTrash2 } from "react-icons/fi"
import { SERIES_STATUS_META, type SeriesStatus } from "@/lib/constants"

const IMG_BASE = "https://image.tmdb.org/t/p/w342"

interface SeriesCardProps {
  id: string
  name: string
  posterPath: string | null
  firstAirDate: string | null
  status?: string | null
  accent?: string
  footerLeft?: React.ReactNode
  footerRight?: React.ReactNode
  progress?: number
  onAdd?: () => void
  onRemove?: () => void
  variant?: "library" | "search" | "default"
}

export function SeriesCard({
  id,
  name,
  posterPath,
  firstAirDate,
  status,
  accent = "accent",
  footerLeft,
  footerRight,
  progress,
  onAdd,
  onRemove,
  variant = "default",
}: SeriesCardProps) {
  const statusMeta = status ? SERIES_STATUS_META[status as SeriesStatus] : undefined

  const cardContent = (
    <Box
      rounded="xl"
      borderWidth="2.5px"
      borderColor="border"
      bg="bg"
      overflow="hidden"
      position="relative"
      boxShadow="3px 3px 0 0 var(--chakra-colors-border)"
      _hover={{
        boxShadow: "4px 4px 0 0 var(--chakra-colors-border)",
        transform: "translate(-1px, -1px)",
      }}
      transition="transform 120ms ease, box-shadow 120ms ease"
      display="flex"
      flexDirection="column"
    >
      {/* Top accent bar */}
      <Box h={1} w="full" bg={accent} />

      {/* Poster */}
      <Box aspectRatio={2 / 3} bg="bg.muted" overflow="hidden">
        {posterPath ? (
          <Image
            src={`${IMG_BASE}${posterPath}`}
            alt={name}
            w="full"
            h="full"
            objectFit="cover"
          />
        ) : (
          <Flex h="full" align="center" justify="center">
            <Text fontSize="sm" color="fg.muted">
              Sem pôster
            </Text>
          </Flex>
        )}
      </Box>

      {/* Gradient divider */}
      <Box h="2px" w="full" bg="accent.subtle" />

      {/* Card body */}
      <Box p={3} flex={1} display="flex" flexDirection="column" gap={2}>
        <Text fontWeight="semibold" fontSize="sm" color="fg" truncate>
          {name}
        </Text>
        {(firstAirDate || statusMeta) && (
          <Flex align="center" gap={2}>
            {firstAirDate && (
              <Text fontSize="xs" color="fg.muted">
                {firstAirDate.slice(0, 4)}
              </Text>
            )}
            {statusMeta && (
              <Badge size="xs" rounded="full" colorPalette={statusMeta.colorPalette}>
                {statusMeta.label}
              </Badge>
            )}
          </Flex>
        )}

        {/* Action buttons */}
        {onAdd && (
          <Button
            size="xs"
            position="relative"
            zIndex={1}
            colorPalette="gray"
            rounded="full"
            fontWeight="semibold"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onAdd()
            }}
            gap={1}
          >
            <Icon as={FiPlus} />
            Adicionar
          </Button>
        )}
        {onRemove && (
          <Button
            size="xs"
            position="relative"
            zIndex={1}
            colorPalette="red"
            variant="subtle"
            rounded="full"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onRemove()
            }}
            gap={1}
          >
            <Icon as={FiTrash2} />
            Remover
          </Button>
        )}

        {/* Footer */}
        {(footerLeft || footerRight || typeof progress === "number") && (
          <Box mt="auto" pt={2} borderTopWidth="1px" borderColor="border.subtle">
            {typeof progress === "number" && (
              <Progress.Root
                value={progress}
                size="xs"
                rounded="full"
                mb={footerLeft || footerRight ? 2 : 0}
              >
                <Progress.Track>
                  <Progress.Range />
                </Progress.Track>
              </Progress.Root>
            )}
            {(footerLeft || footerRight) && (
              <Flex
                alignItems="center"
                justifyContent="space-between"
                fontSize="xs"
                color="fg.muted"
              >
                <Box>{footerLeft}</Box>
                <Box>{footerRight}</Box>
              </Flex>
            )}
          </Box>
        )}
      </Box>

      {variant === "search" && (
        <Box
          asChild
          position="absolute"
          inset={0}
          zIndex={0}
          _focusVisible={{ outline: "3px solid", outlineColor: "accent.solid", outlineOffset: "3px" }}
        >
          <Link href={`/series/${id}`} aria-label={`Ver detalhes de ${name}`} />
        </Box>
      )}
    </Box>
  )

  return cardContent
}
