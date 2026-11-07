/**
 * 文章相关类型
 *
 * ⚠️ 字段以后端契约为准，目前按目标项目的形状先定义。
 */
export interface Article {
  id: number
  title: string
  /** 摘要，列表页展示 */
  summary?: string
  /** 正文，详情页展示 */
  content?: string
  author?: string
  /** 发布日期，ISO 字符串 */
  publishedAt?: string
  /** 分类，如 prose / essay / review */
  category?: string
}

export interface ArticleListParams {
  page?: number
  pageSize?: number
  category?: string
  keyword?: string
}
