/**
 * 错误码 → 用户可读文案
 *
 * 业务码由前后端共同约定；这里只做"兜底翻译"，
 * 如果后端返回了 message，优先展示后端的 message。
 */
export const HTTP_STATUS_MAP: Record<number, string> = {
  400: '请求参数错误',
  401: '登录已过期，请重新登录',
  403: '无权限访问该资源',
  404: '请求的资源不存在',
  405: '请求方法不允许',
  429: '请求过于频繁，请稍后再试',
  500: '服务器内部错误',
  502: '网关错误',
  503: '服务暂时不可用',
  504: '网关超时',
}

export function mapHttpStatusToMessage(status: number): string {
  return HTTP_STATUS_MAP[status] ?? `请求失败（${status}）`
}

export const BUSINESS_CODE_MAP: Record<number, string> = {
  0: '操作成功',
  10001: '账号不存在',
  10002: '密码错误',
  10003: '账号已被禁用',
  30001: '参数校验失败',
  30002: '数据重复，请勿重复提交',
  40001: '文件大小超出限制',
  40002: '文件格式不支持',
}

export function mapBusinessCodeToMessage(code: number, fallback: string): string {
  return BUSINESS_CODE_MAP[code] ?? fallback
}
