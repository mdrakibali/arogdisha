import { CatalogItemForm } from "@/components/catalog/catalog-item-form"

export default function AdminNewSpecialtyPage() {
  return (
    <CatalogItemForm
      kind="specialty"
      backHref="/specialties"
      backLabel="বিশেষজ্ঞতা ক্যাটালগ"
      title="নতুন বিশেষজ্ঞতা যোগ করুন"
      description="ডাক্তার এডিটরে সিলেক্ট করার জন্য নতুন বিশেষজ্ঞতা যোগ করুন।"
    />
  )
}

