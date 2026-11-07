import { useCallback, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import type { AppDispatch, RootState, ThemeMode } from '@/stores'
import { setTheme } from '@/stores/slices/app-ui-slice'
import { STORAGE_KEYS } from '@/utils/storage-keys'

/**
 * 主题管理 Hook
 *
 * 负责三方同步：
 *   Redux state（用户选了 light/dark/system）
 *     → <html class="dark"> + data-theme（CSS 变量靠它切换）
 *     → localStorage（下次打开还是这个偏好，index.html 的脚本也读它）
 */
export function useTheme() {
  const theme = useSelector((state: RootState) => state.appUi.theme)
  const dispatch = useDispatch<AppDispatch>()

  /** 最终生效的主题：system 时由系统偏好决定 */
  const resolved = useMemo<Exclude<ThemeMode, 'system'>>(() => {
    if (theme !== 'system') return theme
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }, [theme])

  /** state → DOM + localStorage */
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolved === 'dark')
    root.dataset.theme = resolved
    localStorage.setItem(STORAGE_KEYS.theme, theme)
  }, [theme, resolved])

  /**
   * 跟随系统时，用户可能在系统设置里切换深浅色。
   * 这时 Redux 的 theme 没变（还是 system），必须监听媒体查询才能实时响应。
   */
  useEffect(() => {
    if (theme !== 'system') return

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event: MediaQueryListEvent) => {
      const next = event.matches ? 'dark' : 'light'
      document.documentElement.classList.toggle('dark', next === 'dark')
      document.documentElement.dataset.theme = next
    }

    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [theme])

  const setThemeMode = useCallback(
    (next: ThemeMode) => dispatch(setTheme(next)),
    [dispatch],
  )

  const toggleTheme = useCallback(
    () => dispatch(setTheme(resolved === 'dark' ? 'light' : 'dark')),
    [dispatch, resolved],
  )

  return { theme, resolved, setTheme: setThemeMode, toggleTheme }
}
