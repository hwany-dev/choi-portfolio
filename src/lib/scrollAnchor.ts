import { getLenis, gsap } from './lenis'

/**
 * 위쪽 내용의 높이가 애니메이션으로 바뀌는 동안 el 을 화면의 같은 자리에 붙잡아 둔다.
 * 위 아코디언이 접히면 아래 제목이 끌려 올라가 스크롤이 튀어 보이므로, 매 프레임 바뀐 만큼 스크롤을 보정한다.
 * 브라우저 기본 scroll anchoring 은 Lenis 의 스크롤 값과 어긋나므로 쓰지 않는다.
 */
export function holdInPlace(el: HTMLElement, durationMs: number) {
  const top = el.getBoundingClientRect().top
  const until = performance.now() + durationMs
  const tick = () => {
    const drift = el.getBoundingClientRect().top - top
    if (Math.abs(drift) >= 0.5) {
      const target = window.scrollY + drift
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(target, { immediate: true, force: true })
      else window.scrollTo(0, target)
    }
    if (performance.now() >= until) gsap.ticker.remove(tick)
  }
  gsap.ticker.add(tick)
}
