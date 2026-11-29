import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

/** 앵커 이동 duration (초) */
export const SCROLL_DURATION = 1.2

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

let lenis: Lenis | null = null
let tick: ((time: number) => void) | null = null
let offScroll: (() => void) | null = null

export function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/** Lenis 싱글톤 + GSAP ticker 연동. reduced-motion이면 만들지 않는다 (네이티브 스크롤) */
export function initLenis(): Lenis | null {
  if (lenis || prefersReducedMotion()) return lenis

  // santalarch 와 같은 값: 휠 한 칸에 덜 움직이고(0.65) 1.8초 동안 expo-out 으로 길게 미끄러진다.
  // 부드러움은 여기 한 곳에서만 만든다 — 스크롤 연출은 전부 scrub: true 로 이 위치에 지연 없이 붙는다
  lenis = new Lenis({ autoRaf: false, duration: 1.8, wheelMultiplier: 0.65 })
  offScroll = lenis.on('scroll', ScrollTrigger.update)
  tick = (time) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export function destroyLenis() {
  if (tick) gsap.ticker.remove(tick)
  offScroll?.()
  lenis?.destroy()
  lenis = null
  tick = null
  offScroll = null
}

export function getLenis(): Lenis | null {
  return lenis
}

interface ScrollOptions {
  offset?: number
  immediate?: boolean
}

/** Lenis가 있으면 스무스, 없으면(reduced-motion) 즉시 이동 */
export function scrollToTarget(target: string | number | HTMLElement, { offset = 0, immediate = false }: ScrollOptions = {}) {
  if (lenis) {
    // 라우트 전환 직후엔 Lenis가 아는 문서 높이(최대 스크롤)가 이전 페이지 값일 수 있다
    lenis.resize()
    lenis.scrollTo(target, { offset, immediate, duration: SCROLL_DURATION, force: true })
    return
  }
  let top: number
  if (typeof target === 'number') top = target
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (!el) return
    top = el.getBoundingClientRect().top + window.scrollY
  }
  window.scrollTo({ top: top + offset, behavior: 'auto' })
}

export function stopScroll() {
  lenis?.stop()
}

export function startScroll() {
  lenis?.start()
}

export { gsap, ScrollTrigger, SplitText }
