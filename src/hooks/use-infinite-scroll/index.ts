import { useEffect, useRef } from 'react'

interface UseInfiniteScrollOptions {
  /** 还有没有下一页 */
  hasMore: boolean
  /** 正在加载：加载中不重复触发 */
  loading: boolean
  /** 触发加载下一页 */
  onLoadMore: () => void
  /** 提前多少像素开始加载，默认 200px（不用等完全滚到底） */
  rootMargin?: string
}

/**
 * 无限滚动
 *
 * 用法：
 *   const sentinelRef = useInfiniteScroll({ hasMore, loading, onLoadMore })
 *   return <ul>...</ul> <div ref={sentinelRef} />
 *
 * 原理：IntersectionObserver 监听「哨兵元素」是否进入视口。
 * 相比监听 scroll 事件：不占主线程、不用手动算 scrollTop + clientHeight。
 */
export function useInfiniteScroll({
  hasMore,
  loading,
  onLoadMore,
  rootMargin = '200px',
}: UseInfiniteScrollOptions) {
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  /** 回调放 ref：避免它每次渲染变化导致 observer 反复重建 */
  const onLoadMoreRef = useRef(onLoadMore)

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore
  }, [onLoadMore])

  useEffect(() => {
    const element = sentinelRef.current
    // 没有哨兵、没有更多、正在加载 —— 都不需要观察
    if (!element || !hasMore || loading) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMoreRef.current()
        }
      },
      { rootMargin },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [hasMore, loading, rootMargin])

  return sentinelRef
}
