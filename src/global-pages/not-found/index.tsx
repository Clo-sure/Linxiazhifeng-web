import { Link } from 'react-router-dom'

import styles from './index.module.css'

/** 404：路由表最后一条通配规则命中时渲染 */
export default function NotFoundPage() {
  return (
    <div className={styles.wrap}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>这条小径没有尽头</h1>
      <p className={styles.desc}>页面可能已被移动，或者链接写错了。</p>
      <Link className={styles.link} to="/">
        回到首页
      </Link>
    </div>
  )
}
