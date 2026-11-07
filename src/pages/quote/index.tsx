import { useState } from 'react'
import { Link } from 'react-router-dom'

import { getQuoteList, type Quote, type QuoteListParams } from '@/api'
import { PageSkeleton } from '@/components'
import { useInfiniteScroll, useRequest } from '@/hooks'
import styles from './index.module.css'

const PAGE_SIZE = 10

/** 分类筛选项：等后端提供 /quotes/categories 后再改成动态渲染 */
const CATEGORIES = [
  { value: '', label: '全部' },
  { value: '文学', label: '文学' },
  { value: '谚语', label: '谚语' },
  { value: '诗歌', label: '诗歌' },
]

/**
 * 名言列表（无限滚动版）
 *
 * 数据流：
 *   第 1 页 → 替换 items
 *   第 N 页 → 追加到 items
 *   切分类 → 清空 items，回到第 1 页
 *
 * 为什么用 onSuccess 而不是在 effect 里监听 data：
 *   data 只保存「最后一次请求」，分页需要累积，所以累积逻辑放在请求成功的回调里最直接。
 */
export default function QuotePage() {
  const [page, setPage] = useState(1)
  const [category, setCategory] = useState('')
  const [items, setItems] = useState<Quote[]>([])
  /** 是否还有下一页：后端 total 不随分类过滤，不能用 total 判断 */
  const [hasMore, setHasMore] = useState(true)

  const { loading, error, run } = useRequest(
    (params: QuoteListParams) => getQuoteList(params),
    {
      auto: true,
      defaultParams: [{ page: 1, page_size: PAGE_SIZE }],
      showError: false,
      onSuccess: (res, params) => {
        const currentPage = params[0]?.page ?? 1
        const list = res.data.list
        setItems((prev) => (currentPage === 1 ? list : [...prev, ...list]))
        // 这一页没满，说明没有下一页了
        setHasMore(list.length === PAGE_SIZE)
      },
    },
  )

  const sentinelRef = useInfiniteScroll({
    // 出错时停掉自动加载，避免「失败 → 立刻重试 → 再失败」的死循环
    hasMore: hasMore && !error,
    loading,
    onLoadMore: () => {
      const next = page + 1
      setPage(next)
      void run({
        page: next,
        page_size: PAGE_SIZE,
        category: category ? [category] : undefined,
      })
    },
  })

  function changeCategory(nextCategory: string) {
    if (nextCategory === category) return
    setCategory(nextCategory)
    setPage(1)
    setItems([])
    setHasMore(true)
    void run({
      page: 1,
      page_size: PAGE_SIZE,
      category: nextCategory ? [nextCategory] : undefined,
    })
  }

  function retry() {
    void run({
      page,
      page_size: PAGE_SIZE,
      category: category ? [category] : undefined,
    })
  }

  const isFirstLoading = loading && items.length === 0
  const isFirstError = !!error && items.length === 0

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>名言</h1>
        <p className={styles.subtitle}>按分类浏览，慢慢读。</p>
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
          <p className={styles.stateTitle}>这里还很安静</p>
          <p className={styles.stateDesc}>该分类下暂时没有名言。</p>
        </div>
      )}

      {items.length > 0 && (
        <>
          <ul className={styles.list}>
            {items.map((quote) => (
              <li key={quote.id} className={styles.item}>
                <Link className={styles.itemLink} to={`/quote/${quote.id}`}>
                  <p className={styles.content}>{quote.content}</p>
                  <p className={styles.meta}>
                    —— {quote.author_name}
                    {quote.source ? ` ${quote.source}` : ''}
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          {/* 加载更多时的轻量反馈；没有更多时直接说结束 */}
          {error && (
            <div className={styles.inlineError} role="alert">
              加载下一页失败：
              <span>{error.message}</span>
              <button type="button" className={styles.retrySmall} onClick={retry}>
                重试
              </button>
            </div>
          )}

          {loading && items.length > 0 && (
            <p className={styles.sentinelText}>正在加载更多…</p>
          )}

          {!hasMore && !loading && (
            <p className={styles.sentinelText}>已经到底了</p>
          )}

          {/* 哨兵：进入视口就触发下一页 */}
          <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />
        </>
      )}
    </div>
  )
}
