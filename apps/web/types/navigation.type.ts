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

