export type CategoryIconName =
  | "hospital"
  | "stethoscope"
  | "microscope"
  | "receipt"
  | "pill"
  | "droplet"
  | "ambulance"
  | "life-buoy"

export type ServiceCategoryItem = Readonly<{
  id: string
  title: string
  subtitle: string
  href: string
  icon: CategoryIconName
}>

export type HospitalHighlightData = Readonly<{
  eyebrow: string
  title: string
  description: string
  verificationNote: string
  detailHref: string
  detailLabel: string
  mapsUrl: string
  mapsLabel: string
}>

export type DoctorPreviewItem = Readonly<{
  id: string
  name: string
  initials: string
  specialty: string
  degrees: string
  chamberName: string
  chamberStatusNote: string
  readonly ratingLabel: string
  readonly imageSrc?: string
  readonly imageAlt?: string
  readonly href: string
}>

export type DiagnosticPreviewItem = Readonly<{
  id: string
  name: string
  location: string
  dghsCode: string | null
  testStatusLabel: string
  verificationLabel: string
  imageSrc: string
  imageAlt: string
  href: string
}>

export type DiagnosticPricePreviewRow = Readonly<{
  id: string
  testName: string
  publishedPriceLabel: string
}>

export type BloodBankPreviewItem = Readonly<{
  id: string
  name: string
  location: string
  href: string
}>

export type ExperienceTopicItem = Readonly<{
  id: string
  title: string
  description: string
  href: string
}>

export type VisitorGuideLink = Readonly<{
  id: string
  label: string
  href: string
}>

export type EmergencyContactCard = Readonly<{
  id: string
  title: string
  description: string
  href: string
  icon: "phone" | "heart" | "file"
}>

export type TrustPillarItem = Readonly<{
  id: string
  title: string
  description: string
  icon: "shield" | "flask" | "help"
}>

export type FaqItem = Readonly<{
  id: string
  question: string
  answer: string
}>
