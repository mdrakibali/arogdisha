import { notFound } from "next/navigation"

import { CatalogItemForm } from "@/components/catalog/catalog-item-form"
import { ADMIN_MEDICAL_TEST_OPTIONS } from "@/constants/navigation.constant"

export default async function AdminEditMedicalTestPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>
}) {
  const { id } = await params
  const item = ADMIN_MEDICAL_TEST_OPTIONS.find((opt) => opt.value === id)
  if (!item) {
    notFound()
  }

  return (
    <CatalogItemForm
      kind="medical-test"
      backHref="/medical-tests"
      backLabel="টেস্ট ক্যাটালগ"
      title="মেডিকেল টেস্ট সম্পাদনা"
      description="অনুমোদিত ডায়াগনস্টিক টেস্টের তথ্য হালনাগাদ করুন।"
      initialValues={{ name: item.label, slug: item.value, category: "blood" }}
    />
  )
}

