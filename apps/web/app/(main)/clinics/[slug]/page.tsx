import Image from "next/image"
import Link from "next/link"
import { MapPin } from "lucide-react"

import { CLINIC_DIRECTORY_ITEMS } from "@/mocks/clinic.mock"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

interface ClinicDetailPageProps {
  readonly params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return CLINIC_DIRECTORY_ITEMS.map((clinic) => ({ slug: clinic.id }))
}

export async function generateMetadata({ params }: ClinicDetailPageProps) {
  const { slug } = await params
  const clinic = CLINIC_DIRECTORY_ITEMS.find((item) => item.id === slug)
  return {
    title: clinic ? `${clinic.name} | আরোগদিশা` : "ক্লিনিকের তথ্য | আরোগদিশা",
  }
}

export default async function ClinicDetailPage({
  params,
}: ClinicDetailPageProps) {
  const { slug } = await params
  const clinic = CLINIC_DIRECTORY_ITEMS.find((item) => item.id === slug)

  if (!clinic) {
    return (
      <section className="bg-background py-12">
        <div className="container space-y-4">
          <h1 className="text-3xl font-bold text-primary">
            প্রতিষ্ঠানটি পাওয়া যায়নি
          </h1>
          <Link className="text-action underline" href="/clinics">
            ক্লিনিকের তালিকায় ফিরে যান
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-background py-9 md:py-12">
      <div className="container space-y-6">
        <nav
          aria-label="ব্রেডক্রাম্ব"
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Link href="/" className="hover:text-primary">
            হোম
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/clinics" className="hover:text-primary">
            ক্লিনিক ও ডায়াগনস্টিক
          </Link>
        </nav>

        <article className="grid gap-6 rounded-xl border border-border p-5 md:grid-cols-[360px_1fr] md:p-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted">
            <Image
              src={clinic.imageSrc}
              alt={clinic.imageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 360px"
              className="object-cover"
            />
          </div>
          <div className="space-y-4">
            <Badge variant="secondary" className="bg-muted text-primary">
              ডায়াগনস্টিক প্রতিষ্ঠান
            </Badge>
            <h1 className="text-3xl font-bold text-primary">{clinic.name}</h1>
            <p className="flex items-center gap-1.5 text-base text-muted-foreground">
              <MapPin className="size-4 text-action" aria-hidden="true" />
              {clinic.area}
            </p>
            <p className="text-base text-foreground">
              {clinic.dghsCode
                ? `DGHS রেজিস্ট্রি কোড: ${clinic.dghsCode}`
                : "DGHS রেজিস্ট্রি কোড: তথ্য নেই"}
            </p>
            <p className="text-sm text-muted-foreground">
              সেবা, খোলার সময় ও মূল্য প্রতিষ্ঠানের সঙ্গে সরাসরি নিশ্চিত করুন।
            </p>
            <LinkButton
              href={clinic.mapsUrl}
              variant="outline"
              size="lg"
              target="_blank"
              rel="noreferrer"
            >
              Google Maps এ পথ দেখুন
            </LinkButton>
          </div>
        </article>
      </div>
    </section>
  )
}
