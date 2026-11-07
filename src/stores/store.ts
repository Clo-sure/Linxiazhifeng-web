import { configureStore } from '@reduxjs/toolkit'

import appUiSlice from './slices/app-ui-slice'
import authSlice from './slices/auth-slice'

/**
 * 应用级 store
 *
 * 只放"跨页面共享"的状态：
 *   - appUi：主题等界面偏好
 *   - auth：登录态
 * 组件内部的临时状态（弹窗开关、输入框内容）继续用 useState。
 */
export const store = configureStore({
  reducer: {
    appUi: appUiSlice.reducer,
    auth: authSlice.reducer
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
