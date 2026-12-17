import type {
  MedicalTestCategoryGroup,
  MedicalTestItem,
  TestAreaOption,
  TestPriceComparisonRow,
} from "@/types/test.type"

export const TEST_AREA_OPTIONS: readonly TestAreaOption[] = [
  { value: "all", label: "উপজেলা: সব" },
  { value: "sadar", label: "ঠাকুরগাঁও সদর" },
  { value: "pirganj", label: "পীরগঞ্জ" },
  { value: "ranisankail", label: "রাণীশংকৈল" },
  { value: "baliadangi", label: "বালিয়াডাঙ্গী" },
  { value: "haripur", label: "হরিপুর" },
] as const

export const MEDICAL_TEST_CATEGORIES: readonly MedicalTestCategoryGroup[] = [
  {
    id: "blood",
    title: "রক্ত পরীক্ষা",
    tests: [
      {
        id: "cbc",
        slug: "cbc",
        name: "CBC — Complete Blood Count",
        shortName: "CBC",
        fullName: "Complete Blood Count",
        categoryId: "blood",
        keywords: ["cbc", "complete blood count", "রক্ত", "blood"],
      },
      {
        id: "fasting-blood-sugar",
        slug: "fasting-blood-sugar",
        name: "Fasting Blood Sugar",
        shortName: "Fasting Blood Sugar",
        fullName: "Fasting Blood Sugar (FBS)",
        categoryId: "blood",
        keywords: [
          "fbs",
          "fasting blood sugar",
          "diabetes",
          "ডায়াবেটিস",
          "সুগার",
        ],
      },
      {
        id: "hba1c",
        slug: "hba1c",
        name: "HbA1c",
        shortName: "HbA1c",
        fullName: "Glycated Hemoglobin (HbA1c)",
        categoryId: "blood",
        keywords: ["hba1c", "a1c", "diabetes", "ডায়াবেটিস", "রক্ত"],
      },
    ],
  },
  {
    id: "imaging",
    title: "ইমেজিং",
    tests: [
      {
        id: "chest-xray-pa",
        slug: "chest-xray-pa-view",
        name: "Chest X-ray (PA View)",
        shortName: "Chest X-ray",
        fullName: "Chest X-ray (PA View)",
        categoryId: "imaging",
        keywords: ["x-ray", "xray", "chest", "pa view", "এক্স-রে", "বুক"],
      },
      {
        id: "ultrasonography",
        slug: "ultrasonography",
        name: "Ultrasonography",
        shortName: "Ultrasonography",
        fullName: "Diagnostic Ultrasonography",
        categoryId: "imaging",
        keywords: ["usg", "ultrasound", "ultrasonography", "আলট্রাসনোগ্রাম"],
      },
    ],
  },
  {
    id: "other",
    title: "অন্যান্য পরীক্ষা",
    tests: [
      {
        id: "urine-re",
        slug: "urine-re",
        name: "Urine R/E",
        shortName: "Urine R/E",
        fullName: "Urine Routine Examination (R/E)",
        categoryId: "other",
        keywords: ["urine", "r/e", "প্রস্রাব"],
      },
      {
        id: "serum-creatinine",
        slug: "serum-creatinine",
        name: "Serum Creatinine",
        shortName: "Serum Creatinine",
        fullName: "Serum Creatinine (Renal Function)",
        categoryId: "other",
        keywords: ["creatinine", "serum", "kidney", "কিডনি"],
      },
    ],
  },
] as const

export const ALL_MEDICAL_TESTS: readonly MedicalTestItem[] =
  MEDICAL_TEST_CATEGORIES.flatMap((category) => category.tests)

export function findMedicalTestBySlug(
  slug: string,
): MedicalTestItem | undefined {
  return ALL_MEDICAL_TESTS.find((test) => test.slug === slug)
}

export function getTestPriceComparisonRows(
  test: MedicalTestItem,
): readonly TestPriceComparisonRow[] {
  return [
    {
      id: `${test.slug}-alpha`,
      facilityName: "আলফা ডায়াগনস্টিক সেন্টার",
      facilitySlug: "sample-diagnostic-1",
      areaKey: "sadar",
      areaLabel: "ঠাকুরগাঁও সদর",
      testLabel: test.shortName,
      publishedPrice: null,
      verificationStatus: "অপেক্ষমাণ",
    },
    {
      id: `${test.slug}-new-desh`,
      facilityName: "নিউ দেশ ডায়াগনস্টিক সেন্টার",
      areaKey: "sadar",
      areaLabel: "ঠাকুরগাঁও সদর",
      testLabel: test.shortName,
      publishedPrice: null,
      verificationStatus: "অপেক্ষমাণ",
    },
    {
      id: `${test.slug}-seven-day`,
      facilityName: "সেভেন ডে ডায়াগনস্টিক সেন্টার",
      areaKey: "sadar",
      areaLabel: "ঠাকুরগাঁও সদর",
      testLabel: test.shortName,
      publishedPrice: null,
      verificationStatus: "অপেক্ষমাণ",
    },
  ]
}
