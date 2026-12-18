export type FilePurpose =
  | "FACILITY_PHOTO"
  | "DOCTOR_PHOTO"
  | "VERIFICATION_EVIDENCE"
  | "HOSPITAL_GUIDE_MEDIA"

export interface UploadValidationResult {
  mimeType: string
  extension: string
  sizeBytes: number
}

export interface FileMetadataItem {
  id: string
  originalName: string
  mimeType: string
  sizeBytes: number
  purpose: string
}

