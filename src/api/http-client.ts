/**
 * 全项目唯一的 axios 实例
 *
 * 职责：
 *   1. 统一 baseURL、超时（Content-Type 交给 axios 按数据类型推断）
 *   2. 请求前自动带上 Bearer Token
 *   3. 响应后统一解包 { code, message, data }，code !== 0 直接抛 RequestError
 *   4. 把 axios / 网络错误统一转成 RequestError
 *
 * 业务代码只使用文件底部的 get/post/put/patch/del，不要直接 import axios。
 */
import axios from 'axios'
import type { AxiosRequestConfig } from 'axios'

import type { ApiResponse } from './global-type'
import { RequestError, ErrorType } from './http-error'
import { mapBusinessCodeToMessage, mapHttpStatusToMessage } from './status-code-map'
import { STORAGE_KEYS } from '@/utils/storage-keys'

const request = axios.create({
  // 开发环境走 Vite 代理（见 vite.config.ts），生产环境由 Nginx 反代 /api
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  timeout: 10000,
  // 数组参数序列化成 category=a&category=b（后端要求重复 key，不是 category[]=a）
  paramsSerializer: { indexes: null },
})

// ---------- 请求拦截器：加 token ----------
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.token)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// ---------- 响应拦截器：解包 + 统一错误 ----------
request.interceptors.response.use(
  (response) => {
    const body = response.data as ApiResponse<unknown> | undefined

    // 有些接口（文件下载等）可能不返回该结构，直接放行
    if (!body || typeof body !== 'object' || !('code' in body)) {
      return response.data
    }

    if (Number(body.code) !== 0) {
      throw new RequestError(
        ErrorType.BUSINESS_ERROR,
        body.code,
        body.message || mapBusinessCodeToMessage(Number(body.code), '请求失败'),
      )
    }

    // 调用方拿到的是 { code, message, data }，少写一层 .data
    return response.data
  },
  (error) => {
    // 上面 throw 出来的 RequestError 会走到这里，原样抛回去
    if (error instanceof RequestError) {
      return Promise.reject(error)
    }

    if (error.response) {
      const { status, data } = error.response
      const message =
        (data as ApiResponse<unknown> | undefined)?.message ||
        mapHttpStatusToMessage(status)
      return Promise.reject(
        new RequestError(ErrorType.SERVER_ERROR, status, message, error),
      )
    }

    if (error.code === 'ECONNABORTED') {
      return Promise.reject(
        new RequestError(ErrorType.NETWORK_ERROR, 'TIMEOUT', '请求超时，请稍后重试', error),
      )
    }

    return Promise.reject(
      new RequestError(ErrorType.NETWORK_ERROR, 'NETWORK', '网络异常，请检查网络连接', error),
    )
  },
)

/**
 * 注意泛型写法 request.get<T, ApiResponse<T>>
 * 第二个泛型是「拦截器返回后的类型」，不是默认的 AxiosResponse，
 * 否则 TS 会认为你拿到的是 { data, status, headers }。
 */
export function get<T>(
  url: string,
  params?: Record<string, unknown>,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<T>> {
  return request.get<T, ApiResponse<T>>(url, { params, ...config })
}

export function post<T>(
  url: string,
  // unknown：既支持普通对象（JSON），也支持 URLSearchParams / FormData
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<T>> {
  return request.post<T, ApiResponse<T>>(url, data, config)
}

export function put<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<T>> {
  return request.put<T, ApiResponse<T>>(url, data, config)
}

export function patch<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<T>> {
  return request.patch<T, ApiResponse<T>>(url, data, config)
}

export function del<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<T>> {
  return request.delete<T, ApiResponse<T>>(url, config)
}

export default request
