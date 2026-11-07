/**
 * 后端统一响应结构
 *
 * 这是前后端最重要的契约：所有接口的 HTTP body 都必须是这个形状。
 * 后端同事如果改了结构，只需调整这里 + http-client 的拦截器。
 */
export interface ApiResponse<T> {
  /** 业务状态码：0 表示成功，非 0 表示业务异常 */
  code: number | string
  /** 提示信息，可直接展示给用户 */
  message: string
  /** 业务数据，失败时通常为 null */
  data: T
}

/** 分页响应：列表接口统一使用该结构 */
export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  page_size: number
}

/** 下拉筛选项（分类、标签等通用） */
export interface Category {
  value: string
  label: string
}
