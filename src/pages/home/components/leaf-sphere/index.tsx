import { useEffect, useRef } from 'react'

import styles from './index.module.css'

/**
 * 首页品牌视觉：可拖动的“叶片球”
 *
 * 纯 Canvas，不依赖任何接口或图片：
 *   1. 用斐波那契球算法把 N 个点均匀铺在球面上
 *   2. 每帧旋转 → 透视投影到 2D → 按深度排序（近大远小）
 *   3. 每片叶子用两段贝塞尔曲线画出来
 *
 * 交互：鼠标/手指拖拽改变旋转速度，松手后有惯性；系统开启“减少动态效果”时只画一帧。
 */

interface Leaf {
  /** 经度 */
  theta: number
  /** 纬度（极角） */
  phi: number
  size: number
  spin: number
  tone: number
}

interface Palette {
  primary: string
  brand: string
}

const LEAF_COUNT = 280
const MAX_DPR = 2
const AUTO_SPEED = 0.0025
const FRICTION = 0.94
const MAX_TILT = 1.1

function createLeaves(): Leaf[] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))

  return Array.from({ length: LEAF_COUNT }, (_, index) => {
    // y 从 1 均匀降到 -1，保证点在球面上均匀分布
    const y = 1 - (index / (LEAF_COUNT - 1)) * 2

    return {
      theta: goldenAngle * index,
      phi: Math.acos(Math.max(-1, Math.min(1, y))),
      size: 4 + Math.random() * 4.5,
      spin: Math.random() * Math.PI * 2,
      tone: index % 2,
    }
  })
}

/** 从 CSS 变量读品牌色，主题切换后重新读 */
function readPalette(): Palette {
  const computed = getComputedStyle(document.documentElement)
  return {
    primary: computed.getPropertyValue('--primary').trim() || '#087f65',
    brand: computed.getPropertyValue('--brand').trim() || '#2675ad',
  }
}

export default function LeafSphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvasNode = canvasRef.current
    if (!canvasNode) return

    const contextNode = canvasNode.getContext('2d')
    if (!contextNode) return

    // 显式标注类型：TS 的控制流收窄不会穿透到下面的嵌套函数里
    const canvas: HTMLCanvasElement = canvasNode
    const context: CanvasRenderingContext2D = contextNode

    const leaves = createLeaves()
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let width = 0
    let height = 0
    let radius = 0
    let palette = readPalette()
    let frameId = 0
    let angleY = 0
    let angleX = 0.28
    let velocityY = AUTO_SPEED
    let velocityX = 0
    let dragging = false
    let lastPointerX = 0
    let lastPointerY = 0

    function resize() {
      const rect = canvas.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      radius = Math.min(width, height) * 0.34
    }

    function drawLeaf(
      x: number,
      y: number,
      size: number,
      rotation: number,
      color: string,
      alpha: number,
    ) {
      context.save()
      context.translate(x, y)
      context.rotate(rotation)
      context.globalAlpha = alpha
      context.fillStyle = color

      // 叶子轮廓：上下两个尖，两侧用二次贝塞尔鼓起来
      context.beginPath()
      context.moveTo(0, -size)
      context.quadraticCurveTo(size * 0.9, -size * 0.15, 0, size)
      context.quadraticCurveTo(-size * 0.9, -size * 0.15, 0, -size)
      context.fill()

      // 叶脉
      context.strokeStyle = 'rgba(255, 255, 255, 0.32)'
      context.lineWidth = Math.max(0.5, size * 0.08)
      context.beginPath()
      context.moveTo(0, -size * 0.75)
      context.lineTo(0, size * 0.75)
      context.stroke()

      context.restore()
    }

    function draw() {
      if (width === 0 || height === 0) return

      context.clearRect(0, 0, width, height)

      const cosY = Math.cos(angleY)
      const sinY = Math.sin(angleY)
      const cosX = Math.cos(angleX)
      const sinX = Math.sin(angleX)
      const centerX = width / 2
      const centerY = height / 2

      const projected = leaves.map((leaf) => {
        const sinPhi = Math.sin(leaf.phi)
        const x = sinPhi * Math.cos(leaf.theta)
        const y = Math.cos(leaf.phi)
        const z = sinPhi * Math.sin(leaf.theta)

        // 绕 Y 轴旋转
        const x1 = x * cosY + z * sinY
        const z1 = -x * sinY + z * cosY
        // 绕 X 轴旋转
        const y1 = y * cosX - z1 * sinX
        const z2 = y * sinX + z1 * cosX

        // 透视：z 越大（越靠近观察者）放得越大
        const perspective = 1 / (1 - z2 * 0.35)

        return {
          x: centerX + x1 * radius * perspective,
          y: centerY + y1 * radius * perspective,
          depth: z2,
          size: leaf.size * perspective,
          spin: leaf.spin + angleY,
          tone: leaf.tone,
        }
      })

      // 先画远的，再画近的，产生遮挡关系
      projected.sort((a, b) => a.depth - b.depth)

      for (const point of projected) {
        const alpha = 0.35 + ((point.depth + 1) / 2) * 0.65
        const color = point.tone === 0 ? palette.primary : palette.brand
        drawLeaf(point.x, point.y, point.size, point.spin, color, alpha)
      }
    }

    function tick() {
      if (!dragging) {
        // 松手后惯性衰减，并慢慢回到自动旋转速度
        velocityY += (AUTO_SPEED - velocityY) * 0.02
        velocityX *= FRICTION
      }

      angleY += velocityY
      angleX = Math.max(-MAX_TILT, Math.min(MAX_TILT, angleX + velocityX))

      draw()
      frameId = requestAnimationFrame(tick)
    }

    function start() {
      if (frameId) return
      frameId = requestAnimationFrame(tick)
    }

    function stop() {
      if (frameId) cancelAnimationFrame(frameId)
      frameId = 0
    }

    function onPointerDown(event: PointerEvent) {
      dragging = true
      lastPointerX = event.clientX
      lastPointerY = event.clientY
      canvas.style.cursor = 'grabbing'
      canvas.setPointerCapture(event.pointerId)
    }

    function onPointerMove(event: PointerEvent) {
      if (!dragging) return
      const deltaX = event.clientX - lastPointerX
      const deltaY = event.clientY - lastPointerY
      lastPointerX = event.clientX
      lastPointerY = event.clientY
      velocityY = deltaX * 0.0012
      velocityX = deltaY * 0.0008
    }

    function onPointerUp(event: PointerEvent) {
      dragging = false
      canvas.style.cursor = 'grab'
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId)
      }
    }

    function handleMotionChange() {
      if (motionQuery.matches) {
        stop()
        draw()
      } else {
        start()
      }
    }

    function handleThemeChange() {
      palette = readPalette()
      if (motionQuery.matches) draw()
    }

    const resizeObserver = new ResizeObserver(() => {
      resize()
      draw()
    })
    const themeObserver = new MutationObserver(handleThemeChange)

    resize()
    resizeObserver.observe(canvas)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    motionQuery.addEventListener('change', handleMotionChange)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)

    if (motionQuery.matches) {
      draw()
    } else {
      start()
    }

    return () => {
      stop()
      resizeObserver.disconnect()
      themeObserver.disconnect()
      motionQuery.removeEventListener('change', handleMotionChange)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      canvas.style.cursor = ''
    }
  }, [])

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
}
