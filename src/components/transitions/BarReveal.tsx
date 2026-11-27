import { useLayoutEffect, useRef } from 'react'
import { useSectionRef } from '../../hooks/useActiveSection'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap, SCRUB } from '../../lib/lenis'
import type { SectionId } from '../../lib/sections'
import styles from './BarReveal.module.css'

/** 시작할 때 바의 폭·높이 (화면 대비) — santalarch 문이 좁아진 세로 막대 */
const BAR_START_WIDTH = 0.003
const BAR_DOOR_HEIGHT = 0.78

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
        // transform 은 합성 레이어에서 처리돼 부드럽고, 가운데 기준이라 양쪽으로 똑같이 퍼진다
        // (clip-path 문자열 보간은 브라우저가 inset 값을 줄여 돌려줘 한쪽만 움직일 수 있다)
        .fromTo('[data-bar]', { scaleX: BAR_START_WIDTH, scaleY: 0 }, { scaleY: BAR_DOOR_HEIGHT, duration: 0.3 })
        .to('[data-bar]', { scaleY: 1, duration: 0.15 })
        .to('[data-bar]', { scaleX: 1, duration: 0.6, ease: 'power2.inOut' })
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
