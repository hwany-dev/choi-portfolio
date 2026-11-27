import { useLayoutEffect, useRef } from 'react'
import { useSectionRef } from '../../hooks/useActiveSection'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap, SCRUB } from '../../lib/lenis'
import type { SectionId } from '../../lib/sections'
import styles from './BarReveal.module.css'

interface Props {
  /** 덮은 뒤 가운데에 뜨는 작은 라벨 (줄 단위) */
  lines: readonly string[]
  /** 뒤쪽 절반을 등록할 다음 섹션 — 덮인 뒤 페이지 테마가 미리 어두워진다 */
  next: SectionId
}

/**
 * 밝은 섹션 → 어두운 섹션 전환 (santalarch Door → Works, 캡처 03~06).
 * 화면 가운데 얇은 세로 바가 위아래로 길어진 뒤 좌우로 넓어져 화면을 덮고, 가운데 라벨이 나타난다.
 */
export default function BarReveal({ lines, next }: Props) {
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const nextRef = useSectionRef(next)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (reduced || !root) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: SCRUB },
        })
        .fromTo('[data-bar]', { clipPath: 'inset(50% 49.85% 50% 49.85%)' }, { clipPath: 'inset(11% 49.85% 11% 49.85%)', duration: 0.3 })
        .to('[data-bar]', { clipPath: 'inset(0% 49.85% 0% 49.85%)', duration: 0.15 })
        .to('[data-bar]', { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power2.inOut' })
        .fromTo('[data-label]', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: 'power3.out' }, '-=0.1')
        .to({}, { duration: 0.25 })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  if (reduced) return null

  return (
    <div ref={rootRef} className={styles.root} aria-hidden="true">
      <div className={styles.stage}>
        <div className={styles.bar} data-bar />
        <p className={styles.label} data-label>
          {lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      </div>
      <div ref={nextRef} className={styles.nextZone} />
    </div>
  )
}
