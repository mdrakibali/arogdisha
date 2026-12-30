export type MedicalTestCategoryId = "blood" | "imaging" | "other"

export interface TestAreaOption {
  readonly value: string
  readonly label: string
}

export interface MedicalTestItem {
  readonly id: string
  readonly slug: string
  readonly name: string
  readonly shortName: string
  readonly fullName: string
  readonly categoryId: MedicalTestCategoryId
  readonly keywords: readonly string[]
}

export interface MedicalTestCategoryGroup {
  readonly id: MedicalTestCategoryId
  readonly title: string
  readonly tests: readonly MedicalTestItem[]
}

export type TestVerificationStatus = "অপেক্ষমাণ" | "যাচাই করা"

export interface TestPriceComparisonRow {
  readonly id: string
  readonly facilityName: string
  readonly facilitySlug?: string
  readonly areaKey: string
  readonly areaLabel: string
  readonly testLabel: string
  readonly publishedPrice: number | null
  readonly verificationStatus: TestVerificationStatus
}
