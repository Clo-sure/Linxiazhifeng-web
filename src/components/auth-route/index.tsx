import type { ReactNode } from 'react'
import { useSelector } from 'react-redux' 
import { Navigate, useLocation } from 'react-router-dom'

import type { RootState } from '@/stores'

/**
 * 路由守卫：包在需要登录的布局外面
 *
 * 未登录时重定向到 /auth，并把"原本想去的地址"放进 state.from，
 * 登录成功后可以跳回去（见 pages/auth）。
 *
 * 为什么用组件而不是路由配置里的 loader？
 * 项目用的是 BrowserRouter + <Routes>（声明式），没有 loader；
 * 用一个包裹组件最简单，也不依赖数据路由。
 */
export function AuthRoute({ children }: { children: ReactNode }) {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/auth"
        replace
        state={{ from: location.pathname + location.search }}
      />
    )
  }

  return <>{children}</>
}
