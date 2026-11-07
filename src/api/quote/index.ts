/**
 * 名言接口
 *
 * 真实路径：
 *   GET /api/v1/quote/list?page=1&page_size=10&category=文学
 *   GET /api/v1/quote/detail?id=7
 *   GET /api/v1/quote/latest?count=3
 */
import type { ApiResponse, PaginatedResponse } from '../global-type'
import { get } from '../http-client'
import type { Quote, QuoteListParams } from './type'

/** GET /api/v1/quote/list */
export function getQuoteList(
  params: QuoteListParams = {},
): Promise<ApiResponse<PaginatedResponse<Quote>>> {
  return get<PaginatedResponse<Quote>>('/quote/list', {
    page: params.page,
    page_size: params.page_size,
    category: params.category,
  })
}

/** GET /api/v1/quote/detail?id=7 */
export function getQuoteById(id: number): Promise<ApiResponse<Quote>> {
  return get<Quote>('/quote/detail', { id })
}

export type * from './type'
