import { useLayoutEffect, useRef, type Ref } from 'react'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap } from '../../lib/lenis'
import styles from './ApproachIntro.module.css'

/** 화면을 붙잡아 두는 스크롤 길이 (뷰포트 높이 배수) */
const PIN_LENGTH = '+=320%'

interface Props {
  lead: readonly string[]
  pivot: string
  follow: readonly string[]
}

function Line({ text, className, pivotRef }: { text: string; className?: string; pivotRef?: Ref<HTMLSpanElement> }) {
  return (
    <span ref={pivotRef} className={`${styles.line} ${className ?? ''}`} data-line>
      <span className={styles.lineInner} data-line-inner>
        {text}
      </span>
    </span>
  )
}

/**
 * APPROACH 1~2막 (santalarch Philosophy 도입부 재해석).
 * 1막: 밝은 화면에 줄들이 아래에서 차례로 올라와 오른쪽 정렬로 쌓인다.
 * 전환: 위·아래 검은 바가 마지막 줄(pivot)을 향해 닫히고, 그 줄만 남은 채 화면이 어두워진다.
 * 2막: pivot이 맨 윗줄 자리로 올라가고 이어지는 줄들이 드러난다.
 */
export default function ApproachIntro({ lead, pivot, follow }: Props) {
  const reduced = usePrefersReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const lightPivotRef = useRef<HTMLSpanElement>(null)
  const darkPivotRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const stage = stageRef.current
    const lightPivot = lightPivotRef.current
    const darkPivot = darkPivotRef.current
    if (reduced || !stage || !lightPivot || !darkPivot) return

    const ctx = gsap.context(() => {
      // offset* 는 transform 영향을 받지 않으므로 리프레시 때마다 안정적으로 재계산된다
      const pivotTop = () => lightPivot.offsetTop
      const pivotBottom = () => stage.offsetHeight - (lightPivot.offsetTop + lightPivot.offsetHeight)
      const darkShiftX = () => lightPivot.offsetLeft - darkPivot.offsetLeft
      const darkShiftY = () => lightPivot.offsetTop - darkPivot.offsetTop

      const tl = gsap.timeline({
        defaults: { ease: 'power3.inOut' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: PIN_LENGTH,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      })

      tl.from('[data-light] [data-line-inner]', { yPercent: 110, duration: 1, stagger: 0.35, ease: 'power3.out' })
        .to('[data-bar="top"]', { height: pivotTop, duration: 1.2 }, '+=0.4')
        .to('[data-bar="bottom"]', { height: pivotBottom, duration: 1.2 }, '<')
        .set('[data-dark]', { autoAlpha: 1 })
        .set('[data-bar]', { autoAlpha: 0 })
        .fromTo('[data-dark-stack]', { x: darkShiftX, y: darkShiftY }, { x: darkShiftX, y: 0, duration: 1.2 }, '+=0.3')
        .from('[data-dark] [data-follow] [data-line-inner]', { yPercent: 110, duration: 1, stagger: 0.3, ease: 'power3.out' }, '<0.5')
        .to({}, { duration: 0.8 })
    }, stage)
    return () => ctx.revert()
  }, [reduced])

  return (
    <div ref={stageRef} className={styles.stage} data-reduced={reduced}>
      <p className={`${styles.stack} ${styles.lightStack}`} data-light>
        {lead.map((text) => (
          <Line key={text} text={text} />
        ))}
        <Line text={pivot} pivotRef={lightPivotRef} />
      </p>

      <span className={`${styles.bar} ${styles.barTop}`} data-bar="top" aria-hidden="true" />
      <span className={`${styles.bar} ${styles.barBottom}`} data-bar="bottom" aria-hidden="true" />

      <div className={styles.dark} data-dark>
        <p className={`${styles.stack} ${styles.darkStack}`} data-dark-stack>
          <Line text={pivot} pivotRef={darkPivotRef} />
          {follow.map((text, i) => (
            <span key={text} data-follow className={`${styles.follow} ${i === 0 ? styles.indent : ''}`}>
              <Line text={text} />
            </span>
          ))}
        </p>
      </div>
    </div>
  )
}
