import { useLayoutEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap, ScrollTrigger } from '../../lib/lenis'
import styles from './ApproachCounters.module.css'

/**
 * 줄이 오른쪽에서 미끄러져 들어오는 정도 (santalarch 실측).
 * 가로 이동 = SLIDE × 화면 폭 × (줄의 화면 속 높이 / 화면 높이)², 화면 오른쪽 밖에서 멈춘다.
 * 아래쪽 줄일수록 덜 들어와 계단처럼 보이고, 위로 갈수록 감속하며 col5에 닿는다.
 */
const SLIDE = 0.5
/** 오른쪽에서 밀려 들어오는 연출은 넓은 화면에서만 (santalarch 도 1024px 초과에서만). 좁은 화면은 줄이 잘리지 않게 제자리 */
const SLIDE_QUERY = '(min-width: 1025px)'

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
 * 왼쪽 큰 제목은 화면 가운데에 머물고, 오른쪽 카운터 줄들은 위로 올라가며 오른쪽 화면 밖에서
 * 미끄러져 들어온다 (오른쪽 절반에 맞춘 크기 — 원본처럼 거대하면 라벨이 잘려 읽히지 않는다). 각 숫자는 화면에 들어올 때 0에서 값까지 올라간다.
 */
export default function ApproachCounters({ title, label, counters }: Props) {
  const reduced = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (reduced || !root) return
    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>('[data-row]')
      const setters = rows.map((row) => gsap.quickSetter(row, 'x', 'px'))
      // 줄마다 화면 속 높이로 가로 위치를 정한다 (세로는 일반 스크롤).
      // 위치는 refresh 때만 재고, 스크롤 중엔 스크롤 값으로 계산만 한다 (레이아웃 읽기 없음)
      let docTops: number[] = []
      let offscreens: number[] = []
      const measure = () => {
        docTops = rows.map((row) => row.getBoundingClientRect().top + window.scrollY)
        offscreens = rows.map((row) => innerWidth - row.offsetLeft) // 이만큼 밀면 화면 오른쪽 밖
      }
      const wide = window.matchMedia(SLIDE_QUERY)
      const place = (scroll: number) => {
        if (!wide.matches) {
          setters.forEach((set) => set(0))
          return
        }
        const vw = innerWidth
        const vh = innerHeight
        rows.forEach((_, i) => {
          const t = Math.max(0, (docTops[i] - scroll) / vh)
          setters[i](Math.min(offscreens[i], SLIDE * vw * t * t))
        })
      }
      ScrollTrigger.create({
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => place(self.scroll()),
        onRefresh: (self) => {
          measure()
          place(self.scroll())
        },
      })
      measure()
      place(window.scrollY)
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

      <ul className={styles.list}>
        {counters.map((c) => (
          <li key={c.label} className={styles.row} data-row>
            <span data-value={c.value}>{c.value}</span> {c.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
