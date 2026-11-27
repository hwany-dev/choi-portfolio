import { useLayoutEffect, useRef } from 'react'
import { useSiteSettings } from '../../data/queries'
import { useSectionRef } from '../../hooks/useActiveSection'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { getLenis, gsap, SCRUB, ScrollTrigger } from '../../lib/lenis'
import { navSuppressed } from '../../lib/navigation'
import Wordmark from '../../components/Wordmark/Wordmark'
import Home from '../Home/Home'
import styles from './LoopEnd.module.css'

/** 이 진행률을 넘으면 히어로 복제 화면이 충분히 드러난 것으로 보고 고정 내비를 숨긴다 */
const MIRROR_VISIBLE = 0.85
/** 맨 위로 점프하는 진행률 (끝에 닿기 직전) */
const JUMP_AT = 0.998

/** 맨 위로 순간 이동 — 복제 화면과 실제 히어로가 같은 모양이라 이음매가 보이지 않는다 */
function jumpToTop() {
  const lenis = getLenis()
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else window.scrollTo(0, 0)
  navSuppressed.set(false)
  ScrollTrigger.update()
}

/**
 * 페이지 끝 무한 루프 (santalarch 푸터).
 * 어두운 화면에 거대 워드마크가 아래에서 올라오고 → 가운데부터 밝은 띠가 벌어지며
 * 히어로와 똑같은 복제 화면이 드러난다 → 끝에 닿는 순간 맨 위로 점프해 처음부터 이어진다.
 * 앞쪽은 'footer'(어두움), 뒤쪽은 'home'(밝음)으로 등록해 페이지 테마가 점프 전에 이미 밝아지게 한다.
 */
export default function LoopEnd() {
  const { data: settings } = useSiteSettings()
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const darkZoneRef = useSectionRef('footer')
  const lightZoneRef = useSectionRef('home')
  const title = settings?.siteTitle ?? ''

  useLayoutEffect(() => {
    const root = rootRef.current
    if (reduced || !root || !title) return
    const inset = (top: number | string, bottom: number | string) => `inset(${top} 0% ${bottom} 0%)`
    const ctx = gsap.context(() => {
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: SCRUB,
            onUpdate: (self) => {
              navSuppressed.set(self.progress > MIRROR_VISIBLE)
              if (self.direction > 0 && self.progress >= JUMP_AT) jumpToTop()
            },
            onLeaveBack: () => navSuppressed.set(false),
          },
        })
        // 1) 어두운 화면에서 워드마크가 아래에서 올라온다
        .from('[data-dark-wordmark] [data-letter-inner]', { yPercent: 110, stagger: 0.04, duration: 0.6, ease: 'power3.out' })
        // 2) 가운데부터 밝은 띠가 벌어지고, 복제 히어로가 제자리(맨 위)로 올라온다
        .fromTo('[data-panel="top"]', { clipPath: inset('0%', '50%') }, { clipPath: inset('0%', '100%'), duration: 1, ease: 'power2.inOut' }, '+=0.3')
        .fromTo('[data-panel="bottom"]', { clipPath: inset('50%', '0%') }, { clipPath: inset('100%', '0%'), duration: 1, ease: 'power2.inOut' }, '<')
        .from('[data-mirror]', { yPercent: 35, duration: 1, ease: 'power2.inOut' }, '<')
    }, root)
    return () => {
      ctx.revert()
      navSuppressed.set(false)
    }
  }, [reduced, title])

  if (reduced) {
    return (
      <footer id="footer" ref={darkZoneRef} className={styles.static}>
        {title && <Wordmark text={title} />}
      </footer>
    )
  }

  return (
    <footer id="footer" ref={rootRef} className={styles.root}>
      <div className={styles.stage}>
        <div className={styles.mirror} data-mirror>
          <Home mirror />
        </div>

        {(['top', 'bottom'] as const).map((side) => (
          <div key={side} className={styles.panel} data-panel={side} aria-hidden="true">
            {title && (
              <div className={styles.darkWordmark} data-dark-wordmark>
                <Wordmark text={title} />
              </div>
            )}
          </div>
        ))}
      </div>

      <div ref={darkZoneRef} className={styles.darkZone} />
      <div ref={lightZoneRef} className={styles.lightZone} />
    </footer>
  )
}
