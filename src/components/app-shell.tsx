"use client"

import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import {
  Box,
  Flex,
  HStack,
  IconButton,
  Image,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react"
import { FiSearch, FiBookOpen, FiClock, FiHome, FiMenu, FiX } from "react-icons/fi"
import { useState } from "react"
import { UserMenu } from "@/components/user-menu"
import { ProfileDialog } from "@/components/profile-dialog"
import { DevCredit } from "@/components/dev-credit"

const navLinks = [
  { href: "/", label: "Início", icon: FiHome },
  { href: "/search", label: "Buscar", icon: FiSearch },
  { href: "/library", label: "Biblioteca", icon: FiBookOpen },
  { href: "/history", label: "Histórico", icon: FiClock },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const isMobile = useBreakpointValue({ base: true, md: false })
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  return (
    <Flex direction="column" minH="100vh" bg="bg.subtle">
      {/* Navbar — sticky, translucent, hairline border (Vercel header) */}
      <Box
        as="nav"
        aria-label="Navegação principal"
        position="sticky"
        top={0}
        zIndex={40}
        borderBottomWidth="3px"
        borderColor="border"
      >
        <Box bg="bg.subtle">
          <Flex
            maxW="7xl"
            mx="auto"
            px={{ base: 4, md: 6 }}
            h={16}
            align="center"
            justify="space-between"
          >
            {/* Logo */}
            <HStack gap={2}>
              {isMobile && (
                <IconButton
                  aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
                  aria-expanded={mobileOpen}
                  aria-controls="app-mobile-navigation"
                  variant="ghost"
                  size="sm"
                  onClick={() => setMobileOpen(!mobileOpen)}
                >
                  {mobileOpen ? <FiX /> : <FiMenu />}
                </IconButton>
              )}
              <Link href="/" style={{ textDecoration: "none" }}>
                <HStack gap={2}>
                  <Image
                    src="/logo.svg"
                    alt="Episodic"
                    boxSize={8}
                    rounded="lg"
                    objectFit="contain"
                  />
                  <Text fontSize="lg" fontWeight="bold" letterSpacing="tight">
                    <Text as="span" color="fg">Epi</Text>
                    <Text as="span" color="accent">sodic</Text>
                  </Text>
                </HStack>
              </Link>
            </HStack>

            {/* Desktop Nav */}
            {!isMobile && (
              <HStack gap={1}>
                {navLinks.map((link) => {
                  const NavIcon = link.icon
                  const isActive = link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`)
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      style={{ textDecoration: "none" }}
                    >
                      <HStack
                        gap={2}
                        px={3}
                        py={2}
                        rounded="md"
                        fontWeight={isActive ? "bold" : "medium"}
                        color={isActive ? "fg" : "fg.muted"}
                        bg={isActive ? "bg.muted" : "transparent"}
                        borderWidth="2.5px"
                        borderColor={isActive ? "border" : "transparent"}
                        boxShadow={
                          isActive
                            ? "2px 2px 0 0 var(--chakra-colors-border)"
                            : "none"
                        }
                        _hover={{ bg: "bg.muted", color: "fg" }}
                        transition="backgrounds, box-shadow 100ms ease"
                      >
                        <NavIcon size={16} />
                        <Text fontSize="sm" fontWeight={isActive ? "semibold" : "normal"}>
                          {link.label}
                        </Text>
                      </HStack>
                    </Link>
                  )
                })}
              </HStack>
            )}

            {/* User Menu */}
            <UserMenu onOpenProfile={() => setProfileOpen(true)} />
          </Flex>
        </Box>

        {/* Mobile Menu */}
        {isMobile && mobileOpen && (
          <Box
            id="app-mobile-navigation"
            borderTopWidth="2.5px"
            borderColor="border"
            bg="bg.subtle"
            px={4}
            py={3}
          >
            {navLinks.map((link) => {
              const NavIcon = link.icon
              const isActive = link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  style={{ textDecoration: "none" }}
                  onClick={() => setMobileOpen(false)}
                >
                  <HStack
                    gap={3}
                    px={3}
                    py={3}
                    rounded="md"
                    fontWeight={isActive ? "bold" : "medium"}
                    color={isActive ? "fg" : "fg.muted"}
                    bg={isActive ? "bg.muted" : "transparent"}
                    borderWidth="2.5px"
                    borderColor={isActive ? "border" : "transparent"}
                    boxShadow={
                      isActive
                        ? "2px 2px 0 0 var(--chakra-colors-border)"
                        : "none"
                    }
                    _hover={{ bg: "bg.muted", color: "fg" }}
                  >
                    <NavIcon size={18} />
                    <Text fontSize="sm" fontWeight={isActive ? "semibold" : "normal"}>
                      {link.label}
                    </Text>
                  </HStack>
                </Link>
              )
            })}
          </Box>
        )}
      </Box>

      <Box flex={1}>{children}</Box>

      {/* Footer */}
      <Box
        as="footer"
        bg="bg.muted"
        borderTopWidth="3px"
        borderColor="border"
        py={4}
        px={6}
      >
        <Flex direction="column" align="center" gap={2}>
          <Text fontSize="xs" color="fg.muted" fontFamily="mono">
            Episodic
          </Text>
          <DevCredit />
        </Flex>
      </Box>

      <ProfileDialog
        open={profileOpen}
        onOpenChange={setProfileOpen}
        onOpenLibrary={() => router.push("/library")}
      />
    </Flex>
  )
}
