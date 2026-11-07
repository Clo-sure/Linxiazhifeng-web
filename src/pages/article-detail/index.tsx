import { ArrowLeftOutlined } from '@ant-design/icons'
import { Link, useParams } from 'react-router-dom'

import { getArticleById } from '@/api'
import { PageSkeleton } from '@/components'
import { useRequest } from '@/hooks'
import styles from './index.module.css'

/** 把正文按空行切成段落，避免整段文字挤在一起 */
function toParagraphs(content?: string): string[] {
  if (!content) return []
  return content.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
}

export default function ArticleDetailPage() {
  const { id } = useParams()
  const articleId = Number(id)
  const isValidId = Number.isInteger(articleId) && articleId > 0

  const { data, loading, error, run } = useRequest(
    (targetId: number) => getArticleById(targetId),
    { auto: isValidId, defaultParams: [articleId], showError: false },
  )

  const article = data?.data
  const paragraphs = toParagraphs(article?.content)

  if (!isValidId) {
    return (
      <div className={styles.state}>
        <p className={styles.stateTitle}>无效的文章编号</p>
        <Link className={styles.back} to="/articles">
          返回列表
        </Link>
      </div>
    )
  }

  return (
    <article className={styles.page}>
      <Link className={styles.back} to="/articles">
        <>
          <ArrowLeftOutlined /> 返回列表
        </>
      </Link>

      {loading && !article && <PageSkeleton variant="detail" />}

      {error && !article && (
        <div className={styles.state} role="alert">
          <p className={styles.stateTitle}>加载失败</p>
          <p className={styles.stateDesc}>{error.message}</p>
          <button type="button" className={styles.retry} onClick={() => void run(articleId)}>
            重试
          </button>
        </div>
      )}

      {article && (
        <>
          <header className={styles.header}>
            <h1 className={styles.title}>{article.title}</h1>
            <p className={styles.meta}>
              {article.author ?? '佚名'}
              {article.category ? ` · ${article.category}` : ''}
              {article.publishedAt
                ? ` · ${new Date(article.publishedAt).toLocaleDateString('zh-CN')}`
                : ''}
            </p>
          </header>

          <div className={styles.body}>
            {paragraphs.length > 0 ? (
              paragraphs.map((text, index) => (
                <p key={index} className={styles.paragraph}>
                  {text}
                </p>
              ))
            ) : (
              <p className={styles.paragraph}>（暂无正文）</p>
            )}
          </div>
        </>
      )}
    </article>
  )
}
