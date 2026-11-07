/**
 * 认证接口
 *
 * 只负责"调哪个地址、传什么、返回什么"，不处理状态和跳转。
 * 状态写入在 stores/slices/auth-slice，跳转在页面里做。
 */
import type { ApiResponse } from '../global-type'
import { post } from '../http-client'
import type { AuthResult, LoginParams, RegisterParams } from './type'

/**
 * 注册：POST /api/v1/auth/register
 *
 * 后端要求 x-www-form-urlencoded，所以传 URLSearchParams 而不是普通对象。
 * axios 遇到 URLSearchParams 会自动把 Content-Type 设为 application/x-www-form-urlencoded。
 */
export function register(params: RegisterParams): Promise<ApiResponse<AuthResult>> {
  return post<AuthResult>(
    '/auth/register',  
    new URLSearchParams({ email: params.email, password: params.password }),
  )
}

/** 登录：POST /api/v1/auth/login（同样使用表单编码） */
export function login(params: LoginParams): Promise<ApiResponse<AuthResult>> {
  return post<AuthResult>(
    '/auth/login',
    new URLSearchParams({ email: params.email, password: params.password }),
  )
}

/** 退出登录：通知后端让 token 失效 */
export function logout(): Promise<ApiResponse<null>> {
  return post<null>('/auth/logout')
}

export type * from './type'
