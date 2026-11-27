import { useLayoutEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap } from '../../lib/lenis'
import styles from './ApproachCounters.module.css'

interface Counter {
  value: number
  label: string
}

interface Props {
  label: string
  title: string
  counters: readonly Counter[]
}

/**
 * APPROACH 4막 (santalarch 'WE / SEE HEAR TOUCH FEEL'):
 * 왼쪽 큰 제목은 sticky, 오른쪽 큰 카운터 줄들이 스크롤로 지나가며 0에서 값까지 올라간다.
 */
export default function ApproachCounters({ label, title, counters }: Props) {
  const reduced = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (reduced || !root) return
    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>('[data-counter]').forEach((row) => {
        const num = row.querySelector<HTMLElement>('[data-value]')
        const target = Number(num?.dataset.value)
        if (!num || !Number.isFinite(target)) return
        const state = { n: 0 }
        gsap
          .timeline({ scrollTrigger: { trigger: row, start: 'top 85%', once: true } })
          .from(row, { yPercent: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out' })
          .to(
            state,
            {
              n: target,
              duration: 1.6,
              ease: 'power2.out',
              onUpdate: () => {
                num.textContent = String(Math.round(state.n))
              },
            },
            '<',
          )
      })
    }, root)
    return () => ctx.revert()
  }, [reduced, counters])

  return (
    <div ref={ref} className={`grid ${styles.counters}`}>
      <div className={styles.side}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.label}>{label}</p>
      </div>

      <ul className={styles.list}>
        {counters.map((c) => (
          <li key={c.label} className={styles.row} data-counter>
            <span className={styles.value} data-value={c.value}>
              {c.value}
            </span>{' '}
            <span>{c.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
