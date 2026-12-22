import { getAdminData } from "@/services/session.service"

import { CatalogItemForm } from "@/components/catalog/catalog-item-form"

export default async function AdminEditSpecialtyPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>
}) {
  const { id } = await params
  const { data: item } = await getAdminData(
    (api) => api.getSpecialty(id),
    `/specialties/${id}`,
  )

  return (
    <CatalogItemForm
      kind="specialty"
      backHref="/specialties"
      backLabel="বিশেষজ্ঞতা ক্যাটালগ"
      title="বিশেষজ্ঞতা সম্পাদনা"
      description="নিয়ন্ত্রিত বিশেষজ্ঞতার নাম ও বিবরণ হালনাগাদ করুন।"
      item={item}
    />
  )
}
