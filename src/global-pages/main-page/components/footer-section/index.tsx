import styles from './index.module.css'

/** 页脚：版权与站点说明，所有页面共享 */
export default function FooterSection() {
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p>© {year} 林下之风 · 名言与经典美文聚合</p>
        <p className={styles.meta}>内容仅供学习交流</p>
      </div>
    </footer>
  )
}
