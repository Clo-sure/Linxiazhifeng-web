/**
 * 防抖：连续触发时只执行最后一次
 *
 * 典型场景：搜索框输入。用户打「月亮」两个字会触发两次 onChange，
 * 防抖保证停止输入 300ms 后才真正发请求。
 */
export interface DebouncedFn<A extends unknown[]> {
  (...args: A): void
  /** 取消尚未执行的定时器（组件卸载时调用，避免内存泄漏） */
  cancel: () => void
}

export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  wait = 300,
): DebouncedFn<A> {
  let timer: ReturnType<typeof setTimeout> | null = null

  const debounced = (...args: A) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      timer = null
      fn(...args)
    }, wait)
  }

  debounced.cancel = () => {
    if (timer) clearTimeout(timer)
    timer = null
  }

  return debounced
}
