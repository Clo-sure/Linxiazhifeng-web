import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { RequestError } from '@/api/http-error'

/**
 * 请求 Hook：把 loading / error / data / 竞态收进一个地方
 *
 * 用法：
 *   const { data, loading, run } = useRequest(getQuoteList, { auto: true, defaultParams: [{ page: 1 }] })
 */
interface UseRequestOptions<D, P extends unknown[]> {
  /** 组件挂载时自动执行一次，默认 false */
  auto?: boolean
  /** auto 为 true 时使用的参数 */
  defaultParams?: P
  /** 失败时是否自动弹 toast，默认 true */
  showError?: boolean
  onSuccess?: (data: D, params: P) => void
  onError?: (error: RequestError, params: P) => void
}

interface UseRequestResult<D, P extends unknown[]> {
  data: D | undefined
  error: RequestError | undefined
  loading: boolean
  /** 手动触发（参数类型由请求函数推导） */
  run: (...params: P) => Promise<D | undefined>
  /** 用上一次的参数重跑 */
  refresh: () => Promise<D | undefined>
  /** 清空 data / error（切换表单、关闭弹窗时用） */
  reset: () => void
}

const EMPTY_PARAMS = [] as unknown[]

export function useRequest<D, P extends unknown[] = []>(
  requestFn: (...params: P) => Promise<D>,
  options: UseRequestOptions<D, P> = {},
): UseRequestResult<D, P> {
  const { auto = false, defaultParams, showError = true, onSuccess, onError } = options

  const [data, setData] = useState<D>()
  const [error, setError] = useState<RequestError>()
  const [loading, setLoading] = useState(false)

  /**
   * 请求序号：每次 run 自增。
   * 响应回来时比对序号，只有「最新那次」才允许写 state —— 这就是防竞态。
   */
  const requestIdRef = useRef(0)
  const lastParamsRef = useRef<P>(defaultParams ?? (EMPTY_PARAMS as unknown as P))

  /**
   * 用 ref 保存「最新一次渲染」的请求函数与回调。
   *
   * 注意：不能在 render 里直接写 ref.current —— react-hooks/refs 会报
   * "Cannot access refs during render"。放到 effect 里同步是官方推荐做法。
   * effect 按声明顺序执行，所以这个 effect 会先于下面的 auto effect 跑。
   */
  const latestRef = useRef({ requestFn, onSuccess, onError })

  useEffect(() => {
    latestRef.current = { requestFn, onSuccess, onError }
  }, [requestFn, onSuccess, onError])

  const run = useCallback(
    async (...params: P): Promise<D | undefined> => {
      const requestId = ++requestIdRef.current
      lastParamsRef.current = params
      setLoading(true)
      setError(undefined)

      const { requestFn: latestRequestFn, onSuccess: latestOnSuccess, onError: latestOnError } =
        latestRef.current

      try {
        const result = await latestRequestFn(...params)
        if (requestId === requestIdRef.current) {
          setData(result)
          latestOnSuccess?.(result, params)
        }
        return result
      } catch (caught) {
        const requestError =
          caught instanceof RequestError
            ? caught
            : new RequestError('NETWORK_ERROR', 'UNKNOWN', '请求失败，请稍后重试', caught)

        if (requestId === requestIdRef.current) {
          setError(requestError)
          latestOnError?.(requestError, params)
          if (showError) toast.error(requestError.message)
        }
        return undefined
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false)
        }
      }
    },
    [showError],
  )

  const refresh = useCallback(() => run(...lastParamsRef.current), [run])

  const reset = useCallback(() => {
    /**
     * 序号自增：让「已经发出但还没回来」的请求失效，
     * 避免切换表单后旧响应把新的 error/data 覆盖掉。
     */
    requestIdRef.current += 1
    setData(undefined)
    setError(undefined)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!auto) return
    // 自动请求必须在挂载后立刻进入 loading 态，setState 是预期行为
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void run(...lastParamsRef.current)
    // 只在挂载时自动请求一次；run 的引用变化不应触发重新请求
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto])

  return { data, error, loading, run, refresh, reset }
}
