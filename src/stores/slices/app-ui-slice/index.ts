import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import { STORAGE_KEYS } from '@/utils/storage-keys'

/** 主题模式：跟随系统 / 强制浅色 / 强制深色 */
export type ThemeMode = 'light' | 'dark' | 'system'

interface AppUiState {
  theme: ThemeMode
}

/**
 * 初始化时读取上次保存的偏好。
 * 为什么不同时读 DOM 上的 .dark？因为 index.html 的脚本只负责"首帧防闪"，
 * 这里需要的是"用户选的是 light/dark/system 哪一种"，两者信息不同。
 */
function getInitialTheme(): ThemeMode {
  if (typeof localStorage === 'undefined') return 'system'
  const stored = localStorage.getItem(STORAGE_KEYS.theme)
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system'
}

const initialState: AppUiState = {
  theme: getInitialTheme(),
}

const appUiSlice = createSlice({
  name: 'appUi',
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload
    },
  },
})

export const { setTheme } = appUiSlice.actions
export default appUiSlice
