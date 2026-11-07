import { ArrowLeftOutlined } from '@ant-design/icons'
import { Link, useParams } from 'react-router-dom'

import { getQuoteById } from '@/api'
import { PageSkeleton } from '@/components'
import { useRequest } from '@/hooks'
import styles from './index.module.css'

/**
 * 名言详情
 *
 * 路由参数用 useParams 拿，注意它永远是 string，
 * 要自己转成 number 并校验（/quote/abc 这种非法 id 不该发请求）。
 */
export default function QuoteDetailPage() {
  const { id } = useParams()
  const quoteId = Number(id)
  const isValidId = Number.isInteger(quoteId) && quoteId > 0

  const { data, loading, error, run } = useRequest(
    (targetId: number) => getQuoteById(targetId),
    {
      // id 非法时不自动请求
      auto: isValidId,
      defaultParams: [quoteId],
      showError: false,
    },
  )

  const quote = data?.data

  if (!isValidId) {
    return (
      <div className={styles.state}>
        <p className={styles.stateTitle}>无效的名言编号</p>
        <Link className={styles.back} to="/quotes">
          返回列表
        </Link>
      </div>
    )
  }

  return (
    <article className={styles.page}>
      <Link className={styles.back} to="/quotes">
        <>
          <ArrowLeftOutlined /> 返回列表
        </>
      </Link>

      {loading && !quote && <PageSkeleton variant="detail" />}

      {error && !quote && (
        <div className={styles.state} role="alert">
          <p className={styles.stateTitle}>加载失败</p>
          <p className={styles.stateDesc}>{error.message}</p>
          <button type="button" className={styles.retry} onClick={() => void run(quoteId)}>
            重试
          </button>
        </div>
      )}

      {quote && (
        <>
          <blockquote className={styles.quote}>
            <p className={styles.content}>{quote.content}</p>
            <footer className={styles.footer}>
              <span className={styles.author}>—— {quote.author_name}</span>
              {quote.source && <span className={styles.source}>{quote.source}</span>}
            </footer>
          </blockquote>

          {quote.category.length > 0 && (
            <span className={styles.tag}>{quote.category.join(' / ')}</span>
          )}
        </>
      )}
    </article>
  )
}
