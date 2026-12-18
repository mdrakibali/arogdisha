import { CatalogItemForm } from "@/components/catalog/catalog-item-form"

export default function AdminNewMedicalTestPage() {
  return (
    <CatalogItemForm
      kind="medical-test"
      backHref="/medical-tests"
      backLabel="টেস্ট ক্যাটালগ"
      title="নতুন মেডিকেল টেস্ট যোগ করুন"
      description="পরীক্ষার মূল্য এডিটরে সিলেক্ট করার জন্য নতুন টেস্ট যোগ করুন।"
    />
  )
}

