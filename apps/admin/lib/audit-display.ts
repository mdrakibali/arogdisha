const actionLabels = new Map([
  ["CREATED", "যোগ করা হয়েছে"],
  ["UPDATED", "বদলানো হয়েছে"],
  ["ARCHIVED", "সরানো হয়েছে"],
  ["DEACTIVATED", "নিষ্ক্রিয় করা হয়েছে"],
  ["CHANGED", "বদলানো হয়েছে"],
  ["UPLOADED", "আপলোড হয়েছে"],
  ["DELETED", "মুছে ফেলা হয়েছে"],
  ["REVOKED", "বাতিল হয়েছে"],
  ["APPROVED", "অনুমোদিত হয়েছে"],
  ["REJECTED", "প্রত্যাখ্যাত হয়েছে"],
  ["NEEDS_REVISION", "সংশোধন চাওয়া হয়েছে"],
  ["HIDDEN", "সরানো হয়েছে"],
  ["VISIBLE", "আবার দেখানো হচ্ছে"],
  ["ACTIVE", "চালু করা হয়েছে"],
  ["SUSPENDED", "বন্ধ করা হয়েছে"],
])

const verificationLabels = new Map([
  ["VERIFY_VERIFIED", "যাচাই হয়েছে"],
  ["VERIFY_PENDING", "যাচাই অপেক্ষমাণ করা হয়েছে"],
  ["VERIFY_REJECTED", "যাচাই প্রত্যাখ্যাত হয়েছে"],
  ["VERIFY_NEEDS_REVERIFICATION", "পুনরায় যাচাই চাওয়া হয়েছে"],
])

const entityLabels = new Map([
  ["doctor", "ডাক্তার"],
  ["doctor_chamber", "ডাক্তারের চেম্বার"],
  ["healthcare_facility", "প্রতিষ্ঠান"],
  ["facility", "প্রতিষ্ঠান"],
  ["ambulance", "অ্যাম্বুলেন্স"],
  ["emergency_contact", "জরুরি নম্বর"],
  ["test_price", "পরীক্ষার মূল্য"],
  ["medical_test", "পরীক্ষা"],
  ["specialty", "বিশেষজ্ঞতা"],
  ["hospital_fee", "হাসপাতালের ফি"],
  ["blood_bank_service", "ব্লাড ব্যাংকের সেবা"],
  ["contribution", "জমা দেওয়া তথ্য"],
  ["review", "রিভিউ"],
  ["information_source", "তথ্যসূত্র"],
  ["file", "ছবি"],
  ["role_delegation", "দায়িত্ব"],
  ["user", "ব্যবহারকারী"],
  ["community_post", "কমিউনিটির পোস্ট"],
  ["community_comment", "কমিউনিটির কমেন্ট"],
])

const entityPaths = new Map([
  ["doctor", "doctors"],
  ["review", "reviews"],
  ["contribution", "submissions"],
  ["test_price", "test-prices"],
  ["specialty", "specialties"],
  ["medical_test", "medical-tests"],
  ["ambulance", "pharmacies-ambulances"],
  ["emergency_contact", "emergency"],
])

export const auditEntityLabel = (entityType: string) =>
  entityLabels.get(entityType) ?? entityType

/** Falls back to the stored action name, so an unknown event stays visible. */
export function auditActionLabel(action: string) {
  if (action === "PRIMARY_HOSPITAL_CHANGED") return "প্রধান হাসপাতাল বদলেছে"
  if (action.endsWith("_AUTO_APPROVED")) return "নিজে থেকে প্রকাশিত হয়েছে"
  if (action.endsWith("_UNDONE")) return "আগের তথ্য ফেরানো হয়েছে"
  if (action.startsWith("USER_ROLE_")) return "ভূমিকা বদলানো হয়েছে"
  const verification = verificationLabels.get(action)
  if (verification) return verification
  for (const [suffix, label] of actionLabels)
    if (action.endsWith(`_${suffix}`)) return label
  return action
}

const entityCollectionPaths = new Map([
  ["community_post", "/community"],
  ["community_comment", "/community"],
  ["user", "/contributors"],
  ["role_delegation", "/contributors"],
  ["healthcare_facility", "/verification"],
  ["facility", "/verification"],
  ["doctor_chamber", "/verification"],
  ["hospital_fee", "/hospitals"],
  ["blood_bank_service", "/blood-banks"],
])

export function auditEventHref(event: {
  entityType: string
  entityId?: string | null
}) {
  const path = entityPaths.get(event.entityType)
  if (path && event.entityId)
    return `/${path}/${encodeURIComponent(event.entityId)}`
  return entityCollectionPaths.get(event.entityType)
}
