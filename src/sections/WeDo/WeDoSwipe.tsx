import { useRef, useState } from 'react'
import { WE_DO } from './content'
import { openCategory } from './openCategory'
import WeDoImage from './WeDoImage'
import styles from './WeDoSwipe.module.css'

/**
 * WE DO 좁은 화면판 (santalarch Services 의 1024px 미만 화면: 손으로 넘기는 사진 캐러셀).
 * 가운데 키워드 하나와 그 설명이 지금 보이는 사진에 맞춰 바뀐다. 다음 사진이 오른쪽에 살짝 보여 넘길 수 있음을 알린다.
 * 넘김은 브라우저 기본 스크롤 스냅 — 터치·트랙패드·키보드가 그대로 동작한다.
 */
export default function WeDoSwipe() {
  const items = WE_DO.items
  const [active, setActive] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)

  // 가로 스크롤 위치 → 지금 가운데에 가장 가까운 사진
  const onScroll = () => {
    const track = trackRef.current
    const first = track?.firstElementChild as HTMLElement | null
    if (!track || !first) return
    const stride = first.offsetWidth + parseFloat(getComputedStyle(track).columnGap || '0')
    const next = Math.min(items.length - 1, Math.max(0, Math.round(track.scrollLeft / stride)))
    if (next !== active) setActive(next)
  }

  const current = items[active]

  return (
    <div className={`grid ${styles.swipe}`}>
      <p className={styles.keywords} aria-live="polite">
        {items.map((item, i) => (
          <button
            key={item.keyword}
            type="button"
            className={styles.keyword}
            data-on={i === active || undefined}
            tabIndex={i === active ? 0 : -1}
            aria-hidden={i !== active}
            onClick={() => openCategory(item)}
          >
            {item.keyword}
          </button>
        ))}
      </p>

      <div ref={trackRef} className={styles.track} onScroll={onScroll}>
        {items.map((item) => (
          <button
            key={item.keyword}
            type="button"
            className={styles.slide}
            aria-label={item.keyword}
            onClick={() => openCategory(item)}
          >
            <WeDoImage category={item.category} className={styles.image} imgClassName={styles.img} />
          </button>
        ))}
      </div>

      <p className={styles.text}>{current.text}</p>
      <p className={styles.count} aria-hidden="true">
        {String(active + 1).padStart(2, '0')} | {String(items.length).padStart(2, '0')}
      </p>
    </div>
  )
}
