import { StatusCodes } from "http-status-codes"

export class ApiError extends Error {
  public readonly statusCode: number
  public readonly code: string
  public readonly details?: Record<string, string>

  constructor(options: {
    statusCode: number
    code: string
    message: string
    details?: Record<string, string>
  }) {
    super(options.message)
    this.statusCode = options.statusCode
    this.code = options.code
    this.details = options.details
    Object.setPrototypeOf(this, new.target.prototype)
  }

  public static badRequest(
    message = "অনুরোধটি সঠিক নয়।",
    details?: Record<string, string>,
  ): ApiError {
    return new ApiError({
      statusCode: StatusCodes.BAD_REQUEST,
      code: "BAD_REQUEST",
      message,
      details,
    })
  }

  public static notFound(message = "তথ্যটি খুঁজে পাওয়া যায়নি।"): ApiError {
    return new ApiError({
      statusCode: StatusCodes.NOT_FOUND,
      code: "NOT_FOUND",
      message,
    })
  }

  public static internal(
    message = "সার্ভারে একটি অপ্রত্যাশিত ত্রুটি হয়েছে।",
  ): ApiError {
    return new ApiError({
      statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
      code: "INTERNAL_SERVER_ERROR",
      message,
    })
  }
}
