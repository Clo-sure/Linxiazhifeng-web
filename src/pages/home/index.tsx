import { Link } from 'react-router-dom'

import LeafSphere from './components/leaf-sphere'
import styles from './index.module.css'

/**
 * 首页
 *
 * 结构：Hero（文案 + 叶片球）+ 入口卡片。
 * 数据接口（最新名言/文章）等后端就绪后再接，这里先保持静态。
 */
export default function HomePage() {
  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.eyebrow}>林下之风</p>
          <h1 className={styles.title}>
            在字里行间，
            <br />
            遇见一阵风。
          </h1>
          <p className={styles.desc}>
            收录古今中外的名言与经典美文，分类规整、持续更新，
            为摘抄、阅读与文案灵感留一处安静的地方。
          </p>

          <div className={styles.actions}>
            <Link className={styles.primaryAction} to="/quotes">
              读名言
            </Link>
            <Link className={styles.secondaryAction} to="/articles">
              看文章
            </Link>
          </div>
        </div>

        <div className={styles.heroVisual}>
          <LeafSphere />
        </div>
      </section>

      <section className={styles.grid}>
        <article className={styles.card}>
          <h2 className={styles.cardTitle}>名言</h2>
          <p className={styles.cardDesc}>按主题、形式、地域筛选，支持无限滚动阅读。</p>
          <Link className={styles.cardLink} to="/quotes">
            去看看 →
          </Link>
        </article>

        <article className={styles.card}>
          <h2 className={styles.cardTitle}>文章</h2>
          <p className={styles.cardDesc}>经典散文、随笔与长篇，支持阅读偏好设置。</p>
          <Link className={styles.cardLink} to="/articles">
            去看看 →
          </Link>
        </article>

        <article className={styles.card}>
          <h2 className={styles.cardTitle}>主题</h2>
          <p className={styles.cardDesc}>浅色与深色随时切换，偏好保存在本地。</p>
          <span className={styles.cardHint}>右上角切换</span>
        </article>
      </section>
    </div>
  )
}
