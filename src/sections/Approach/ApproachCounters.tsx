import { useLayoutEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap, SCRUB } from '../../lib/lenis'
import styles from './ApproachCounters.module.css'

/** 카운터 줄이 스크롤보다 빠르게 올라가는 정도 (자기 높이 대비 %) */
const LIST_DRIFT = -25

interface Counter {
  value: number
  label: string
}

interface Props {
  title: string
  label: string
  counters: readonly Counter[]
}

/**
 * APPROACH 'Play with' — santalarch 'WE / SEE HEAR TOUCH FEEL' 장면.
 * 왼쪽 큰 제목은 화면 가운데에 머물고, 오른쪽 큰 카운터 줄들이 계단식으로 들여쓰기 된 채
 * 스크롤보다 조금 빠르게 지나간다 (원본처럼 잘리면 라벨을 읽을 수 없어 오른쪽 절반에 맞춘 크기). 각 숫자는 화면에 들어올 때 0에서 값까지 올라간다.
 */
export default function ApproachCounters({ title, label, counters }: Props) {
  const reduced = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (reduced || !root) return
    const ctx = gsap.context(() => {
      gsap.to('[data-list]', {
        yPercent: LIST_DRIFT,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: SCRUB },
      })
      gsap.from('[data-title-line]', {
        yPercent: 105,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: root, start: 'top 60%', once: true },
      })

      root.querySelectorAll<HTMLElement>('[data-value]').forEach((num) => {
        const target = Number(num.dataset.value)
        if (!Number.isFinite(target)) return
        const state = { n: 0 }
        num.textContent = '0'
        gsap.to(state, {
          n: target,
          duration: 1.6,
          ease: 'power2.out',
          onUpdate: () => {
            num.textContent = String(Math.round(state.n))
          },
          scrollTrigger: { trigger: num, start: 'top 90%', once: true },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [reduced, counters])

  return (
    <div ref={ref} className={`grid ${styles.counters}`}>
      <span className={styles.centerLine} aria-hidden="true" />

      <div className={styles.side}>
        <h2 className={styles.title}>
          {title.split('\n').map((line, i) => (
            <span key={i} className={styles.titleLine}>
              <span className={styles.titleInner} data-title-line>
                {line}
              </span>
            </span>
          ))}
        </h2>
        <p className={styles.label}>{label}</p>
      </div>

      <ul className={styles.list} data-list>
        {counters.map((c, i) => (
          <li key={c.label} className={styles.row} style={{ marginLeft: `calc(${i} * var(--approach-step))` }}>
            <span data-value={c.value}>{c.value}</span> {c.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
