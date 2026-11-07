/**
 * 统一错误类型
 *
 * 页面里 catch 到的错误永远是 RequestError，
 * 这样 UI 层不用判断"这是 axios 错误还是业务错误"。
 */
export const ErrorType = {
  /** 网络层：断网、超时、DNS 失败、被 CORS 拦截 */
  NETWORK_ERROR: 'NETWORK_ERROR',
  /** HTTP 层：4xx / 5xx */
  SERVER_ERROR: 'SERVER_ERROR',
  /** 业务层：HTTP 200 但 code !== 0 */
  BUSINESS_ERROR: 'BUSINESS_ERROR',
} as const

export type ErrorType = (typeof ErrorType)[keyof typeof ErrorType]

/** 所有请求异常最终都转成这个类的实例 */
export class RequestError extends Error {
  readonly type: ErrorType
  readonly code: number | string
  /** 原始错误，排查问题时用 */
  readonly raw?: unknown

  constructor(type: ErrorType, code: number | string, message: string, raw?: unknown) {
    super(message)
    this.name = 'RequestError'
    this.type = type
    this.code = code
    this.raw = raw
  }
}
