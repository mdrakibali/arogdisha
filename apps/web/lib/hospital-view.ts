import { publicMediaUrl } from "@/lib/api-client"
import type { HospitalDetail } from "@arogdisha/contracts"

import {
  externalHttpUrl,
  feeLabel,
  freshnessLabel,
  phoneHref,
  unavailable,
  verificationLabel,
} from "@/lib/public-display"
import type { getHospitalSections } from "@/services/hospital.service"
import type { HospitalProfileData } from "@/types/hospital.type"

const sectionNavItems = [
  { id: "overview", label: "পরিচিতি", href: "#overview" },
  { id: "departments", label: "বিভাগ ও সেবা", href: "#departments" },
  { id: "hospital-doctors", label: "ডাক্তার", href: "#hospital-doctors" },
  { id: "fees", label: "টিকিট ও ফি", href: "#fees" },
  { id: "visitor-guide", label: "ভিজিটর গাইড", href: "#visitor-guide" },
  { id: "contacts", label: "যোগাযোগ", href: "#contacts" },
  { id: "feedback", label: "সংশোধন ও উৎস", href: "#feedback" },
] as const

export function hospitalVisitorSteps(hospital: HospitalDetail) {
  return [...hospital.visitorSteps]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((step) => ({
      stepNumber: new Intl.NumberFormat("bn-BD").format(step.stepNumber),
      title: step.title,
      description: step.description,
    }))
}

export function hospitalView(
  record: HospitalDetail,
  sections: Awaited<ReturnType<typeof getHospitalSections>>,
): HospitalProfileData {
  const date = freshnessLabel(record.lastVerifiedAt, record.isStale)
  const source = record.sourceName ?? "উৎস প্রকাশিত হয়নি"
  const { hospitalPhonePrimary, hospitalPhoneSecondary, hospitalEmail } =
    sections.contacts
  return {
    badge: verificationLabel(record.verificationStatus),
    name: record.name,
    location: record.location?.address ?? record.upazilaName,
    provenanceLabel: source,
    imageSrc:
      publicMediaUrl(record.imageUrl) ?? "/images/hospitals/care-scene.png",
    imageAlt: record.imageUrl ? record.name : "স্বাস্থ্যসেবার প্রতীকী ছবি",
    imageCaption: record.imageUrl ? "" : "প্রতীকী ছবি",
    freshnessTitle: "তথ্য যাচাই",
    freshnessBody: date,
    mapsUrl: record.location?.googleMapsUrl ?? "",
    guideHref: "/hospital-guide",
    overviewDescription: record.overview ?? unavailable,
    registryEmail: hospitalEmail ?? unavailable,
    regulatoryBody: unavailable,
    registrySourceFooter: source,
    emergencyNumberLabel: "",
    sourceRegistryName: source,
    sourceRegistryUrl: externalHttpUrl(record.sourceUrl) ?? "",
    sourceDisclosureNote: date,
    registryFacts: record.dghsCode
      ? [{ id: "code", label: "প্রতিষ্ঠান কোড", value: record.dghsCode }]
      : [],
    sectionNavItems,
    quickHelpItems: sectionNavItems.filter(({ id }) =>
      ["departments", "fees", "visitor-guide"].includes(id),
    ),
    feeRows: sections.fees.map((fee) => ({
      id: fee.id,
      service: fee.serviceName,
      publishedFee: feeLabel(fee.feeBdt),
      counterLocation: fee.counterLocation ?? unavailable,
      status: [fee.sourceName, freshnessLabel(fee.lastVerifiedAt, fee.isStale)]
        .filter(Boolean)
        .join(" · "),
    })),
    visitorSteps: hospitalVisitorSteps(record),
    buildingFields: sections.departments
      .filter((item) => item.floorOrBuilding)
      .map((item) => ({
        id: item.id,
        label: item.name,
        value: item.floorOrBuilding ?? "",
      })),
    contactFields: [
      {
        id: "address",
        label: "ঠিকানা",
        value: record.location?.address ?? unavailable,
      },
      {
        id: "primary",
        label: "ফোন",
        value: hospitalPhonePrimary ?? unavailable,
        href: phoneHref(hospitalPhonePrimary),
      },
      ...(hospitalPhoneSecondary
        ? [
            {
              id: "secondary",
              label: "বিকল্প ফোন",
              value: hospitalPhoneSecondary,
              href: phoneHref(hospitalPhoneSecondary),
            },
          ]
        : []),
      { id: "email", label: "ইমেইল", value: hospitalEmail ?? unavailable },
    ],
  }
}
