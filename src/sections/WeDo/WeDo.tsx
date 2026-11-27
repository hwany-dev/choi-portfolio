import { useLayoutEffect, useRef } from 'react'
import { normalizeCategory } from '../../data/parse'
import { useSectionRef } from '../../hooks/useActiveSection'
import { useMediaQuery, usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap, SCRUB } from '../../lib/lenis'
import { worksFilterRequest } from '../../lib/worksFilter'
import { WE_DO, type WeDoItem } from './content'
import WeDoImage from './WeDoImage'
import styles from './WeDo.module.css'

/** 키워드가 활성이 아닐 때의 밝기 */
const DIM = 0.3

/** 키워드·사진 클릭 → 위 WORKS 그리드로 올라가 해당 카테고리 필터를 켠다 */
function openCategory(item: WeDoItem) {
  worksFilterRequest.set(normalizeCategory(item.category))
}

/**
 * WE DO (가이드 시트 02, santalarch Services).
 * 큰 'WE DO'가 지나간 뒤 화면이 붙고, 키워드 줄이 왼쪽으로 흘러가며 col5에 온 키워드만 밝아진다.
 * 활성 키워드 아래 사진이 위에서부터 드러나고, 왼쪽 설명이 바뀐다.
 * 모바일·reduced-motion은 세로 목록.
 */
export default function WeDo() {
  const reduced = usePrefersReducedMotion()
  const mobile = useMediaQuery('(max-width: 768px)')
  const rootRef = useRef<HTMLDivElement>(null)
  const sectionRef = useSectionRef('works') // WORKS의 연장 — 내비·인디케이터는 Works 유지
  const items = WE_DO.items
  const animated = !reduced && !mobile

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!animated || !root) return
    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>('[data-word]')
      const offset = (i: number) => -(words[i].offsetLeft - words[0].offsetLeft)

      gsap.set(words.slice(1), { opacity: DIM })
      gsap.set('[data-image]:not(:first-child)', { clipPath: 'inset(0% 0% 100% 0%)' })
      gsap.set('[data-text]:not(:first-child)', { autoAlpha: 0 })

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut', duration: 1 },
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: SCRUB, invalidateOnRefresh: true },
      })
      // fromTo: 위치를 다시 계산(refresh)해도 시작·끝 값이 그대로다 (from 은 중간 상태를 시작값으로 다시 잡을 수 있다)
      tl.fromTo('[data-image]:first-child', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6 })
      for (let i = 1; i < items.length; i++) {
        tl.to('[data-track]', { x: () => offset(i) }, '+=0.4')
          .to(words[i - 1], { opacity: DIM }, '<')
          .to(words[i], { opacity: 1 }, '<')
          .to(`[data-image]:nth-child(${i + 1})`, { clipPath: 'inset(0% 0% 0% 0%)' }, '<')
          // 이전 사진은 위로 걷힌다 — 다음 키워드에 사진이 없어도 이전 사진이 남지 않게
          .to(`[data-image]:nth-child(${i})`, { clipPath: 'inset(0% 0% 100% 0%)' }, '<')
          .to(`[data-text]:nth-child(${i})`, { autoAlpha: 0, duration: 0.4 }, '<')
          .to(`[data-text]:nth-child(${i + 1})`, { autoAlpha: 1, duration: 0.4 }, '<0.5')
      }
      // 퇴장: 키워드 줄이 계속 흘러 마지막 단어도 흐려지고, 사진은 오른쪽부터 가늘어져 사라지고, 설명도 사라진다
      // → 빈 화면이 된 뒤 고정이 풀려 다음 섹션이 올라온다 (santalarch Services → Process)
      const last = items.length - 1
      tl.to('[data-track]', { x: () => offset(last) - words[last].offsetWidth * 1.5 }, '+=0.4')
        .to(words[last], { opacity: DIM }, '<')
        .to('[data-image]', { clipPath: 'inset(0% 100% 0% 0%)' }, '<')
        .to(`[data-text]:nth-child(${items.length})`, { autoAlpha: 0, duration: 0.4 }, '<')
        .to('[data-track]', { autoAlpha: 0, duration: 0.5 }, '-=0.3')
        .to({}, { duration: 0.3 })
    }, root)
    return () => ctx.revert()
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

            <div className={styles.trackWrap}>
              <ul className={styles.track} data-track>
                {items.map((item) => (
                  <li key={item.keyword}>
                    <button type="button" className={styles.word} data-word onClick={() => openCategory(item)}>
                      {item.keyword}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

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
