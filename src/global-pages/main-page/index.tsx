import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'

import { PageSkeleton } from '@/components'
import FooterSection from './components/footer-section'
import HeaderSection from './components/header-section'
import styles from './index.module.css'

/**
 * 主布局
 *
 * 两层 Suspense 的分工：
 *   - App.tsx 的 Suspense：布局组件本身还没下载时，显示整页 AppSkeleton
 *   - 这里的 Suspense：布局已渲染、只有页面组件在下载时，只替换内容区
 * 这样切页面时 Header/Footer 不会闪一下。
 */
export default function MainPage() {
  return (
    <div className={styles.app}>
      <HeaderSection />
      <main className={styles.main}>
        <Suspense fallback={<PageSkeleton variant="home" />}>
          <Outlet />
        </Suspense>
      </main>
      <FooterSection />
    </div>
  )
}
