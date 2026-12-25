export type NavLinkItem = Readonly<{
  label: string
  href: string
}>

export type NavDropdownGroup = Readonly<{
  id: "other-services" | "help"
  label: string
  items: readonly NavLinkItem[]
}>

export type FooterColumn = Readonly<{
  title: string
  links: readonly NavLinkItem[]
}>

export type MobileDrawerCategory = Readonly<{
  label: string
  href: string
}>

export type BottomNavIconId = "home" | "doctors" | "nearby" | "emergency"

export type BottomNavItem = Readonly<{
  id: BottomNavIconId
  label: string
  href: string
  emphasis?: boolean
}>

export type MobileBottomNavProps = Readonly<{
  menuOpen: boolean
  onOpenMenu: () => void
}>
