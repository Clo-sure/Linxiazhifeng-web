/** 文章接口 */
import type { ApiResponse, PaginatedResponse } from '../global-type'
import { get } from '../http-client'
import type { Article, ArticleListParams } from './type'

/** GET /api/articles?page=1&pageSize=10 */
export function getArticleList(
  params: ArticleListParams = {},
): Promise<ApiResponse<PaginatedResponse<Article>>> {
  return get<PaginatedResponse<Article>>('/articles', {
    page: params.page,
    pageSize: params.pageSize,
    category: params.category,
    keyword: params.keyword,
  })
}

/** GET /api/articles/:id */
export function getArticleById(id: number): Promise<ApiResponse<Article>> {
  return get<Article>(`/articles/${id}`)
}

export type * from './type'
