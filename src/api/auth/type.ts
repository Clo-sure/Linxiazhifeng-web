/**
 * 登录 / 注册相关类型
 *
 * 字段以真实后端为准（Apifox「用户登录 → 成功」示例）：
 *   { code, message, data: { token, user_profile: {...} } }
 */
export interface LoginParams {
  email: string
  password: string
}

export interface RegisterParams {
  email: string
  
  password: string
  
  code?: string
}

/** 用户统计数据 */
export interface UserStats {
  readingDays: number
  accumulatedHours: number
  collectionsCount: number
  likesCount: number
}

/** 后端返回的用户档案（snake_case 命名） */
export interface UserProfile {
  id: string
  nickname: string
  avatar_url: string
  introduction: string
  email: string
  website_url: string
  role: string
  created_at: string
  last_login_at: string
  stats: UserStats
  reading_data: unknown[]
}

/** 登录 / 注册成功后的返回体 */
export interface AuthResult {
  token: string
  user_profile: UserProfile
}
