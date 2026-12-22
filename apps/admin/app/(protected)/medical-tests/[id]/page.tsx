import { getAdminData } from "@/services/session.service"

import { CatalogItemForm } from "@/components/catalog/catalog-item-form"

export default async function AdminEditMedicalTestPage({
  params,
}: {
  readonly params: Promise<{ readonly id: string }>
}) {
  const { id } = await params
  const { data: item } = await getAdminData(
    (api) => api.getMedicalTest(id),
    `/medical-tests/${id}`,
  )

  return (
    <CatalogItemForm
      kind="medical-test"
      backHref="/medical-tests"
      backLabel="টেস্ট ক্যাটালগ"
      title="মেডিকেল টেস্ট সম্পাদনা"
      description="অনুমোদিত ডায়াগনস্টিক টেস্টের তথ্য হালনাগাদ করুন।"
      item={item}
    />
  )
}
