import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import { STORAGE_KEYS } from '@/utils/storage-keys'

/** 登录成功后，前端内部使用的字段（由后端 user_profile 映射而来） */
interface AuthPayload {
  token: string
  /** 后端 user_profile.id，UUID 字符串 */
  userId: string
  email: string
  displayName: string
}

interface AuthState {
  isAuthenticated: boolean
  userId: string | null
  email: string | null
  displayName: string | null
  isLoading: boolean
}

/**
 * 刷新页面后从 localStorage 恢复登录态。
 * 内存里的 state 会丢，localStorage 不会，所以初始化必须读它。
 */
function getInitialAuth(): Omit<AuthState, 'isLoading'> {
  if (typeof localStorage === 'undefined') {
    return { isAuthenticated: false, userId: null, email: null, displayName: null }
  }

  const token = localStorage.getItem(STORAGE_KEYS.token)
  return {
    isAuthenticated: Boolean(token),
    userId: localStorage.getItem(STORAGE_KEYS.userId),
    email: localStorage.getItem(STORAGE_KEYS.email),
    displayName: localStorage.getItem(STORAGE_KEYS.displayName),
  }
}

const initialState: AuthState = {
  ...getInitialAuth(),
  isLoading: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /** 登录/注册成功：写内存 + 写 localStorage（http-client 依赖 token 这个 key） */
    setAuthenticated(state, action: PayloadAction<AuthPayload>) {
      const { token, userId, email, displayName } = action.payload

      state.isAuthenticated = true
      state.userId = userId
      state.email = email
      state.displayName = displayName

      localStorage.setItem(STORAGE_KEYS.token, token)
      localStorage.setItem(STORAGE_KEYS.userId, userId)
      localStorage.setItem(STORAGE_KEYS.email, email)
      localStorage.setItem(STORAGE_KEYS.displayName, displayName)
    },

    /** 退出登录：清内存 + 清 localStorage */
    clearAuth(state) {
      state.isAuthenticated = false
      state.userId = null
      state.email = null
      state.displayName = null

      localStorage.removeItem(STORAGE_KEYS.token)
      localStorage.removeItem(STORAGE_KEYS.userId)
      localStorage.removeItem(STORAGE_KEYS.email)
      localStorage.removeItem(STORAGE_KEYS.displayName)
    },

    /** 登录请求进行中，用于禁用按钮、防止重复提交 */
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload
    },
  },
})

export const { setAuthenticated, clearAuth, setLoading } = authSlice.actions
export default authSlice
