import styles from './index.module.css'

/** 骨架屏形态：首页（大块）、列表（多行）、详情（长文） */
export type PageSkeletonVariant = 'home' | 'list' | 'detail'

interface PageSkeletonProps {
  /** 不传默认 list */
  variant?: PageSkeletonVariant
}

/**
 * 页面级骨架屏
 *
 * 用在「布局已经渲染、页面组件还在下载」的空档：
 *   <Suspense fallback={<PageSkeleton variant="list" />}>
 *     <Outlet />
 *   </Suspense>
 *
 * 为什么不用 loading 文案：骨架屏保留布局尺寸，内容到位时不会跳动（CLS 更小）。
 */
export default function PageSkeleton({ variant = 'list' }: PageSkeletonProps) {
  if (variant === 'home') {
    return (
      <div className={styles.wrap} aria-hidden="true">
        <div className={`${styles.bar} ${styles.eyebrow}`} />
        <div className={`${styles.bar} ${styles.heroLine}`} />
        <div className={`${styles.bar} ${styles.heroLineShort}`} />
        <div className={styles.cards}>
          <div className={`${styles.bar} ${styles.card}`} />
          <div className={`${styles.bar} ${styles.card}`} />
        </div>
      </div>
    )
  }

  if (variant === 'detail') {
    return (
      <div className={styles.wrap} aria-hidden="true">
        <div className={`${styles.bar} ${styles.title}`} />
        <div className={`${styles.bar} ${styles.meta}`} />
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className={`${styles.bar} ${styles.line}`}
            style={{ width: index % 3 === 2 ? '62%' : '100%' }}
          />
        ))}
      </div>
    )
  }

  return (
    <div className={styles.wrap} aria-hidden="true">
      <div className={`${styles.bar} ${styles.title}`} />
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className={styles.row}>
          <div className={`${styles.bar} ${styles.rowBar}`} />
          <div className={`${styles.bar} ${styles.rowMeta}`} />
        </div>
      ))}
    </div>
  )
}
