import { notFound } from "next/navigation"

import { CatalogItemForm } from "@/components/catalog/catalog-item-form"
import { ADMIN_SPECIALTY_OPTIONS } from "@/constants/navigation.constant"

export default async function AdminEditSpecialtyPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>
}) {
  const { id } = await params
  const item = ADMIN_SPECIALTY_OPTIONS.find((opt) => opt.value === id)
  if (!item) {
    notFound()
  }

  return (
    <CatalogItemForm
      kind="specialty"
      backHref="/specialties"
      backLabel="বিশেষজ্ঞতা ক্যাটালগ"
      title="বিশেষজ্ঞতা সম্পাদনা"
      description="নিয়ন্ত্রিত বিশেষজ্ঞতার নাম বা স্লাগ হালনাগাদ করুন।"
      initialValues={{ name: item.label, slug: item.value }}
    />
  )
}

