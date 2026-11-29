import { Fragment, useLayoutEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap } from '../../lib/lenis'
import styles from './ApproachStatement.module.css'

/** 문단 단어가 모두 밝아지는 데 쓰는 타임라인 길이 (전체 약 2.4 중) */
const WORDS_SPAN = 0.35

/**
 * APPROACH 소개 — santalarch 'Our Values / Quiet' 장면.
 * 촘촘한 모눈 위에 화면이 고정되고, 큰 단어가 아래에서 올라오고 문단이 단어 단위로 밝아진 뒤
 * 모눈이 걷히고 가운데 세로선만 남는다.
 */
export default function ApproachStatement({ title, body }: { title: string; body: string }) {
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (reduced || !root) return
    const ctx = gsap.context(() => {
      // 의뢰인 요청(2026-11-29): 문단은 화면이 붙을 무렵 이미 다 밝아져 읽을 시간이 있고,
      // 남은 스크롤은 대부분 모눈이 걷히는 데 쓴다
      const words = root.querySelectorAll('[data-word]')
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root, start: 'top 40%', end: 'bottom bottom', scrub: true },
        })
        .from('[data-title]', { yPercent: 105, duration: 0.35, ease: 'power3.out' })
        .fromTo(words, { opacity: 0.15 }, { opacity: 1, duration: 0.15, stagger: WORDS_SPAN / Math.max(1, words.length) }, '<0.05')
        .to('[data-grid]', { opacity: 0, duration: 1.4 }, '>0.2')
        .to({}, { duration: 0.25 }) // 모눈이 걷힌 화면에 잠시 머문다
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <div ref={rootRef} className={styles.root}>
      <div className={`grid ${styles.stage}`}>
        <span className={styles.gridBg} data-grid aria-hidden="true" />
        <span className={styles.centerLine} aria-hidden="true" />

        <h2 className={styles.title}>
          <span className={styles.titleInner} data-title>
            {title}
          </span>
        </h2>

        <p className={styles.body}>
          {body.split('\n').map((line, li) => (
            <Fragment key={li}>
              {li > 0 && <br />}
              {line.split(/(\s+)/).map((part, i) => (part.trim() === '' ? part : <span key={i} data-word>{part}</span>))}
            </Fragment>
          ))}
        </p>
      </div>
    </div>
  )
}
