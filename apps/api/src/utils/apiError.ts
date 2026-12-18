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

  public static unauthorized(
    message = "এই কাজের জন্য লগইন প্রয়োজন।",
  ): ApiError {
    return new ApiError({
      statusCode: StatusCodes.UNAUTHORIZED,
      code: "UNAUTHORIZED",
      message,
    })
  }

  public static forbidden(
    message = "এই কাজের জন্য আপনার অনুমতি নেই।",
  ): ApiError {
    return new ApiError({
      statusCode: StatusCodes.FORBIDDEN,
      code: "FORBIDDEN",
      message,
    })
  }

  public static notFound(message = "তথ্যটি খুঁজে পাওয়া যায়নি।"): ApiError {
    return new ApiError({
      statusCode: StatusCodes.NOT_FOUND,
      code: "NOT_FOUND",
      message,
    })
  }

  public static conflict(
    message = "এই তথ্যটি ইতিমধ্যে সংরক্ষিত আছে।",
  ): ApiError {
    return new ApiError({
      statusCode: StatusCodes.CONFLICT,
      code: "CONFLICT",
      message,
    })
  }

  public static payloadTooLarge(
    message = "অনুরোধের আকার নির্ধারিত সীমার চেয়ে বেশি।",
  ): ApiError {
    return new ApiError({
      statusCode: StatusCodes.REQUEST_TOO_LONG,
      code: "PAYLOAD_TOO_LARGE",
      message,
    })
  }

  public static tooManyRequests(
    message = "অতিরিক্ত অনুরোধ পাঠানো হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।",
  ): ApiError {
    return new ApiError({
      statusCode: StatusCodes.TOO_MANY_REQUESTS,
      code: "TOO_MANY_REQUESTS",
      message,
    })
  }

  public static serviceUnavailable(
    message = "সেবাটি সাময়িকভাবে অনুপলব্ধ।",
  ): ApiError {
    return new ApiError({
      statusCode: StatusCodes.SERVICE_UNAVAILABLE,
      code: "SERVICE_UNAVAILABLE",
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
