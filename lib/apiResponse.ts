import { NextResponse } from 'next/server'

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
}

export function successResponse<T>(data: T, status: number = 200): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    { status }
  )
}

export function errorResponse(
  code: string,
  message: string,
  status: number = 400,
  details?: any
): NextResponse<ApiResponse> {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        details,
      },
    },
    { status }
  )
}

export function notFoundResponse(message: string = 'Resource not found'): NextResponse<ApiResponse> {
  return errorResponse('NOT_FOUND', message, 404)
}

export function validationErrorResponse(
  message: string,
  details?: any
): NextResponse<ApiResponse> {
  return errorResponse('VALIDATION_ERROR', message, 400, details)
}

export function serverErrorResponse(
  message: string = 'Internal server error',
  details?: any
): NextResponse<ApiResponse> {
  return errorResponse('SERVER_ERROR', message, 500, details)
}
