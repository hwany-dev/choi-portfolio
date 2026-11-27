import { useLayoutEffect, useRef } from 'react'
import { useSectionRef } from '../../hooks/useActiveSection'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap, SCRUB } from '../../lib/lenis'
import type { SectionId } from '../../lib/sections'
import PlusIcon from '../Nav/PlusIcon'
import styles from './PlusReveal.module.css'

/** 십자 팔 굵기 / 전체 크기 (PlusIcon viewBox 기준 4.8 / 16) */
const ARM_RATIO = 0.3

/**
 * 어두운 섹션 → 밝은 섹션 전환 (santalarch Company → Contact, 캡처 11·12).
 * 화면이 붙어 있는 동안 가운데 '+'가 점점 커져 화면 전체를 밝게 덮는다.
 * 뒤쪽 절반은 다음 섹션(next)으로 등록해, 덮인 뒤 페이지 테마가 미리 밝아지게 한다.
 */
export default function PlusReveal({ next }: { next: SectionId }) {
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const nextRef = useSectionRef(next)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (reduced || !root) return
    const ctx = gsap.context(() => {
      // 십자 팔이 화면의 긴 변을 덮을 때까지 키운다
      const coverScale = () => {
        const plus = root.querySelector<HTMLElement>('[data-plus]')
        const size = plus?.offsetWidth || 1
        return (Math.max(innerWidth, innerHeight) / (size * ARM_RATIO)) * 1.05
      }
      gsap.fromTo(
        '[data-plus]',
        { scale: 0 },
        {
          scale: coverScale,
          ease: 'power2.in',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: SCRUB, invalidateOnRefresh: true },
        },
      )
    }, root)
    return () => ctx.revert()
  }, [reduced])

  if (reduced) return null

  return (
    <div ref={rootRef} className={styles.root} aria-hidden="true">
      <div className={styles.stage}>
        <span className={styles.plus} data-plus>
          <PlusIcon />
        </span>
      </div>
      <div ref={nextRef} className={styles.nextZone} />
    </div>
  )
}
