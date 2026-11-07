/**
 * 名言相关类型
 *
 * 字段以线上真实响应为准（GET /api/v1/quote/list）：
 *   { id, content, author_name, source, view_count, collected_count, like_count, category[] }
 */
export interface Quote {
  id: number
  content: string
  /** 作者名（不是 author） */
  author_name: string
  /** 出处，可能为空字符串 */
  source: string
  view_count: number
  collected_count: number
  like_count: number
  /** 分类是数组，例如 ["谚语"] */
  category: string[]
}

/** 列表查询参数 */
export interface QuoteListParams {
  page?: number
  /** 后端叫 page_size，不是 pageSize */
  page_size?: number
  /** 分类可以多选，会序列化成 category=a&category=b */
  category?: string[]
}
