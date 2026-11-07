import styles from './index.module.css'

/**
 * 首屏骨架屏
 *
 * 用在「JS 已执行、路由组件还没下载完」的阶段：
 *   <Suspense fallback={<AppSkeleton />}>
 *
 * 它模拟的是整页结构（Header + 内容 + Footer），
 * 和 PageSkeleton 的区别：这个占满整屏，出现在布局还没挂载时。
 */
export default function AppSkeleton() {
  return (
    <div className={styles.app} aria-hidden="true">
      <div className={styles.header}>
        <div className={`${styles.bar} ${styles.logo}`} />
        <div className={`${styles.bar} ${styles.navItem}`} />
        <div className={`${styles.bar} ${styles.action}`} />
      </div>

      <main className={styles.main}>
        <div className={`${styles.bar} ${styles.eyebrow}`} />
        <div className={`${styles.bar} ${styles.heading}`} />
        <div className={`${styles.bar} ${styles.headingShort}`} />
        <div className={`${styles.bar} ${styles.paragraph}`} />

        <div className={styles.cards}>
          <div className={`${styles.bar} ${styles.card}`} />
          <div className={`${styles.bar} ${styles.card}`} />
        </div>
      </main>

      <div className={styles.footer}>
        <div className={`${styles.bar} ${styles.footerBar}`} />
      </div>
    </div>
  )
}
