import { useState } from 'react'
import { Link } from 'react-router-dom'

import { getArticleList, type Article, type ArticleListParams } from '@/api'
import { PageSkeleton } from '@/components'
import { useInfiniteScroll, useRequest } from '@/hooks'
import styles from './index.module.css'

const PAGE_SIZE = 10

/** 分类先写死，等 /articles/categories 接口 */
const CATEGORIES = [
  { value: '', label: '全部' },
  { value: 'prose', label: '散文' },
  { value: 'essay', label: '随笔' },
  { value: 'review', label: '评论' },
]

/** 把 ISO 日期格式化成 2026-11-22，解析失败就原样返回 */
function formatDate(value?: string): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('zh-CN')
}

export default function ArticlePage() {
  const [page, setPage] = useState(1)
  const [category, setCategory] = useState('')
  const [items, setItems] = useState<Article[]>([])
  const [total, setTotal] = useState(0)

  const { loading, error, run } = useRequest(
    (params: ArticleListParams) => getArticleList(params),
    {
      auto: true,
      defaultParams: [{ page: 1, pageSize: PAGE_SIZE }],
      showError: false,
      onSuccess: (res, params) => {
        const currentPage = params[0]?.page ?? 1
        setItems((prev) =>
          currentPage === 1 ? res.data.list : [...prev, ...res.data.list],
        )
        setTotal(res.data.total)
      },
    },
  )

  const hasMore = items.length < total

  const sentinelRef = useInfiniteScroll({
    hasMore: hasMore && !error,
    loading,
    onLoadMore: () => {
      const next = page + 1
      setPage(next)
      void run({ page: next, pageSize: PAGE_SIZE, category: category || undefined })
    },
  })

  function changeCategory(nextCategory: string) {
    if (nextCategory === category) return
    setCategory(nextCategory)
    setPage(1)
    setItems([])
    setTotal(0)
    void run({ page: 1, pageSize: PAGE_SIZE, category: nextCategory || undefined })
  }

  function retry() {
    void run({ page, pageSize: PAGE_SIZE, category: category || undefined })
  }

  const isFirstLoading = loading && items.length === 0
  const isFirstError = !!error && items.length === 0

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>文章</h1>
        <p className={styles.subtitle}>散文、随笔与长篇，慢慢读。</p>
      </header>

      <div className={styles.filters}>
        {CATEGORIES.map((item) => (
          <button
            key={item.value}
            type="button"
            className={
              category === item.value
                ? `${styles.chip} ${styles.chipActive}`
                : styles.chip
            }
            onClick={() => changeCategory(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {isFirstLoading && <PageSkeleton variant="list" />}

      {isFirstError && (
        <div className={styles.state} role="alert">
          <p className={styles.stateTitle}>加载失败</p>
          <p className={styles.stateDesc}>{error.message}</p>
          <button type="button" className={styles.retry} onClick={retry}>
            重试
          </button>
        </div>
      )}

      {!isFirstLoading && !isFirstError && items.length === 0 && (
        <div className={styles.state}>
          <p className={styles.stateTitle}>还没有文章</p>
          <p className={styles.stateDesc}>该分类下暂时没有内容。</p>
        </div>
      )}

      {items.length > 0 && (
        <>
          <ul className={styles.list}>
            {items.map((article) => (
              <li key={article.id} className={styles.item}>
                <Link className={styles.itemLink} to={`/article/${article.id}`}>
                  <h2 className={styles.itemTitle}>{article.title}</h2>
                  {article.summary && (
                    <p className={styles.summary}>{article.summary}</p>
                  )}
                  <p className={styles.meta}>
                    {article.author ?? '佚名'}
                    {article.publishedAt ? ` · ${formatDate(article.publishedAt)}` : ''}
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          {error && (
            <div className={styles.inlineError} role="alert">
              加载下一页失败：<span>{error.message}</span>
              <button type="button" className={styles.retrySmall} onClick={retry}>
                重试
              </button>
            </div>
          )}

          {loading && <p className={styles.sentinelText}>正在加载更多…</p>}
          {!hasMore && !loading && <p className={styles.sentinelText}>已经到底了</p>}

          <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />
        </>
      )}
    </div>
  )
}
