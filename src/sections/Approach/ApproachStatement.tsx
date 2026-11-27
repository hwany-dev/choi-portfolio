import { Fragment, useLayoutEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap, SCRUB } from '../../lib/lenis'
import styles from './ApproachStatement.module.css'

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
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root, start: 'top 40%', end: 'bottom bottom', scrub: SCRUB },
        })
        .from('[data-title]', { yPercent: 105, duration: 0.6, ease: 'power3.out' })
        .fromTo('[data-word]', { opacity: 0.15 }, { opacity: 1, duration: 1, stagger: 0.05 }, '<0.2')
        .to('[data-grid]', { opacity: 0, duration: 0.8 })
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
