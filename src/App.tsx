import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'

import { AuthRoute } from '@/components'
import AppSkeleton from '@/global-pages/app-skeleton'

/**
 * 路由表
 *
 *   /auth    登录/注册（不套布局、不需要登录）
 *   /        主布局（需要登录，AuthRoute 守卫）
 *     index  首页
 *   *        404
 */
const MainPage = lazy(() => import('@/global-pages/main-page'))
const HomePage = lazy(() => import('@/pages/home'))
const QuotePage = lazy(() => import('@/pages/quote'))
const QuoteDetailPage = lazy(() => import('@/pages/quote-detail'))
const ArticlePage = lazy(() => import('@/pages/article'))
const ArticleDetailPage = lazy(() => import('@/pages/article-detail'))
const AuthPage = lazy(() => import('@/pages/auth'))
const NotFoundPage = lazy(() => import('@/global-pages/not-found'))

/**
 * 本地联调开关：false 时跳过登录守卫。
 * 用常量而不是注释，好处是 lint 不会报 AuthRoute 未使用，
 * 恢复守卫也只需要改回 true。
 */
const REQUIRE_AUTH = true

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<AppSkeleton />}>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />

          <Route
            path="/"
            element={
              REQUIRE_AUTH ? (
                <AuthRoute>
                  <MainPage />
                </AuthRoute>
              ) : (
                <MainPage />
              )
            }
          >
            <Route index element={<HomePage />} />
            <Route path="quotes" element={<QuotePage />} />
            <Route path="quote/:id" element={<QuoteDetailPage />} />
            <Route path="articles" element={<ArticlePage />} />
            <Route path="article/:id" element={<ArticleDetailPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

      <Toaster position="top-center" richColors closeButton />
    </BrowserRouter>
  )
}
