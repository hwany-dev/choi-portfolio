import { useLayoutEffect, useRef } from 'react'
import { normalizeCategory } from '../../data/parse'
import { useSectionRef } from '../../hooks/useActiveSection'
import { useMediaQuery, usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap } from '../../lib/lenis'
import { worksFilterRequest } from '../../lib/worksFilter'
import { WE_DO, type WeDoItem } from './content'
import WeDoImage from './WeDoImage'
import styles from './WeDo.module.css'

/** 창에 들어오는 사진의 시작 배율 — 창 왼쪽에 닿으면 1 이 된다 (santalarch 실측 1.5 → 1) */
const ENTER_SCALE = 1.5
/** 칸 사이 간격 (창 너비 비율, santalarch 5vw / 25vw) */
const GAP = 0.2

/** 키워드·사진 클릭 → 위 WORKS 그리드로 올라가 해당 카테고리 필터를 켠다 */
function openCategory(item: WeDoItem) {
  worksFilterRequest.set(normalizeCategory(item.category))
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/**
 * WE DO (가이드 시트 02, santalarch Services).
 * 화면 가운데 오른쪽에 고정된 창(col5~6)이 있고, 키워드와 사진이 같은 칸 간격으로 한 띠가 되어 오른쪽에서 왼쪽으로 흐른다.
 * 창 안의 키워드만 밝다(밝은 줄을 창 모양으로 잘라 흐린 줄 위에 겹친다).
 * 사진은 1.5배 크기로 들어와 창 왼쪽에 닿으며 1배가 되고 그 자리에 멈춰, 다음 사진이 그 위로 밀려 들어와 쌓인다.
 * 마지막 사진이 닿은 뒤에는 쌓인 사진이 함께 왼쪽으로 빠져 창이 빈다.
 * 모바일·reduced-motion은 세로 목록.
 */
export default function WeDo() {
  const reduced = usePrefersReducedMotion()
  const mobile = useMediaQuery('(max-width: 768px)')
  const rootRef = useRef<HTMLDivElement>(null)
  const windowRef = useRef<HTMLDivElement>(null)
  const sectionRef = useSectionRef('works') // WORKS의 연장 — 내비·인디케이터는 Works 유지
  const items = WE_DO.items
  const animated = !reduced && !mobile

  useLayoutEffect(() => {
    const root = rootRef.current
    const win = windowRef.current
    if (!animated || !root || !win) return
    const tracks = [...root.querySelectorAll<HTMLElement>('[data-track]')]
    const images = [...root.querySelectorAll<HTMLElement>('[data-image]')]
    const texts = [...root.querySelectorAll<HTMLElement>('[data-text]')]
    const last = items.length - 1

    // 창 기준 좌표 (리사이즈 때 다시 잰다)
    let winLeft = 0
    let winW = 0
    let from = 0
    let to = 0
    const measure = () => {
      winLeft = win.getBoundingClientRect().left
      winW = win.offsetWidth
      const stride = winW * (1 + GAP)
      from = innerWidth - winLeft // 첫 칸이 화면 오른쪽 끝에서 출발
      to = -(last * stride + winW) // 마지막 칸이 창 왼쪽 밖으로 빠질 때까지
    }

    let active = -2
    const render = (p: number) => {
      const stride = winW * (1 + GAP)
      const shift = from + (to - from) * p
      tracks.forEach((t) => (t.style.transform = `translate3d(${shift}px, 0, 0)`))
      const lastSlot = last * stride + shift
      images.forEach((_, k) => {
        const slot = k * stride + shift
        // 창 왼쪽에 닿으면 멈춰 쌓이고, 마지막 사진이 지나가면 쌓인 사진이 함께 따라 나간다
        const x = Math.max(slot, Math.min(0, lastSlot))
        const scale = 1 + (ENTER_SCALE - 1) * clamp01(slot / winW)
        images[k].style.transform = `translate3d(${x}px, 0, 0) scale(${scale})`
      })
      // 설명: 창의 절반 이상을 덮은 가장 최근 사진의 설명. 모두 빠져나가면 숨긴다
      const covering = images.reduce((n, _, k) => (k * stride + shift <= winW / 2 ? k : n), -1)
      const next = lastSlot < -winW / 2 ? -1 : covering
      if (next !== active) {
        active = next
        texts.forEach((t, k) => t.toggleAttribute('data-on', k === active))
      }
    }

    const state = { p: 0 }
    measure()
    render(0)
    const tween = gsap.to(state, {
      p: 1,
      ease: 'none',
      onUpdate: () => render(state.p),
      scrollTrigger: {
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onRefresh: () => {
          measure()
          render(state.p)
        },
      },
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      ;[...tracks, ...images].forEach((el) => (el.style.transform = ''))
      texts.forEach((t) => t.removeAttribute('data-on'))
    }
  }, [animated, items])

  return (
    <section ref={sectionRef} className={styles.wedo} aria-labelledby="wedo-title">
      <div className={`grid ${styles.intro}`}>
        <h2 id="wedo-title" className={styles.title}>
          {WE_DO.title}
        </h2>
      </div>

      {animated ? (
        <div ref={rootRef} className={styles.root} style={{ height: `calc(100svh + ${items.length + 1} * var(--wedo-step-scroll))` }}>
          <div className={`grid ${styles.stage}`}>
            <div className={styles.texts}>
              {items.map((item) => (
                <p key={item.keyword} className={styles.text} data-text>
                  {item.text}
                </p>
              ))}
            </div>

            {/* 흐린 키워드 줄 (실제 버튼) */}
            <div className={styles.lane}>
              <ul className={`${styles.track} ${styles.dim}`} data-track>
                {items.map((item) => (
                  <li key={item.keyword} className={styles.slot}>
                    <button type="button" className={styles.word} onClick={() => openCategory(item)}>
                      {item.keyword}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* 창: 같은 줄을 밝게 다시 그려 창 모양으로 자르고, 사진도 이 창 안에서만 보인다 */}
            <div ref={windowRef} className={styles.window}>
              <ul className={`${styles.track} ${styles.bright}`} data-track aria-hidden="true">
                {items.map((item) => (
                  <li key={item.keyword} className={styles.slot}>
                    {item.keyword}
                  </li>
                ))}
              </ul>
              <div className={styles.images}>
                {items.map((item) => (
                  <button
                    key={item.keyword}
                    type="button"
                    className={styles.imageButton}
                    data-image
                    tabIndex={-1}
                    aria-hidden="true"
                    onClick={() => openCategory(item)}
                  >
                    <WeDoImage category={item.category} className={styles.image} imgClassName={styles.img} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <ul className={`grid ${styles.list}`}>
          {items.map((item) => (
            <li key={item.keyword} className={styles.listItem}>
              <button type="button" className={styles.listWord} onClick={() => openCategory(item)}>
                {item.keyword}
              </button>
              <p className={styles.listText}>{item.text}</p>
              <button type="button" className={styles.listImage} tabIndex={-1} aria-hidden="true" onClick={() => openCategory(item)}>
                <WeDoImage category={item.category} imgClassName={styles.img} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
