/**
 * 节流：一段时间内最多执行一次
 *
 * 典型场景：滚动监听、拖拽、窗口 resize。
 * 与防抖的区别：防抖会一直等，节流保证「期间至少执行一次」。
 */
export function throttle<A extends unknown[]>(
  fn: (...args: A) => void,
  wait = 200,
): (...args: A) => void {
  let last = 0
  let timer: ReturnType<typeof setTimeout> | null = null

  return (...args: A) => {
    const now = Date.now()
    const remaining = wait - (now - last)

    if (remaining <= 0) {
      if (timer) {
        clearTimeout(timer)
        timer = null
      }
      last = now
      fn(...args)
      return
    }

    // 保证最后一次触发不会丢
    if (!timer) {
      timer = setTimeout(() => {
        last = Date.now()
        timer = null
        fn(...args)
      }, remaining)
    }
  }
}
