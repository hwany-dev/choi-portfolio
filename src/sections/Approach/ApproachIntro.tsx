import { useLayoutEffect, useRef, type Ref } from 'react'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap } from '../../lib/lenis'
import styles from './ApproachIntro.module.css'

/** 선 두께만큼 남겨 두는 밝은 줄 (px) */
const HAIRLINE = 1

interface Props {
  lead: readonly string[]
  pivot: string
  follow: readonly string[]
}

/** 어두운 패널 안의 밝은 글자 스택 — 위·아래 패널에 같은 내용을 겹쳐 그린다 */
function DarkStack({ pivot, follow, pivotRef }: { pivot: string; follow: readonly string[]; pivotRef?: Ref<HTMLSpanElement> }) {
  return (
    <p className={styles.darkStack} data-dark-stack aria-hidden="true">
      <span ref={pivotRef} className={styles.line}>
        {pivot}
      </span>
      {follow.map((text, i) => (
        <span key={text} className={`${styles.line} ${styles[`follow${i}`] ?? ''}`} data-follow>
          {text}
        </span>
      ))}
    </p>
  )
}

/**
 * APPROACH 도입부 — santalarch Philosophy 도입부의 움직임을 따른다.
 * 1) 문구가 일반 스크롤로 올라오다 화면에 고정되고, 가운데 가로선을 넘는 줄부터 지워진다.
 * 2) 위·아래에서 어두운 띠가 커지며 마지막 줄(pivot)만 밝은 띠 안에 남는다.
 * 3) 밝은 띠가 pivot 아래 한 줄로 줄었다가 사라지고, 화면 전체가 어두워진다.
 * 4) pivot이 한 줄 올라가고 이어지는 줄들이 흐리게 나타났다가 밝아진다.
 */
export default function ApproachIntro({ lead, pivot, follow }: Props) {
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const blockRef = useRef<HTMLParagraphElement>(null)
  const pivotRef = useRef<HTMLSpanElement>(null)
  const darkPivotRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    const block = blockRef.current
    const lightPivot = pivotRef.current
    const darkPivot = darkPivotRef.current
    if (reduced || !root || !stage || !block || !lightPivot || !darkPivot) return

    const ctx = gsap.context(() => {
      // 모든 값은 offset*(transform 무시) 기준 → 리사이즈 시 invalidateOnRefresh 로 다시 계산
      const H = () => stage.offsetHeight
      const maskY = () => block.offsetTop // 가로선 = 문구 블록이 놓인 높이
      const pivotBottom = () => maskY() + lightPivot.offsetHeight
      const lineH = () => lightPivot.offsetHeight
      const inset = (top: number, bottom: number) => `inset(${top}px 0px ${bottom}px 0px)`
      const darkX = () => block.offsetLeft + lightPivot.offsetLeft - darkPivot.offsetLeft
      const darkY = () => maskY() - darkPivot.offsetTop

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
      })

      tl
        // 어두운 스택의 pivot을 밝은 pivot의 최종 위치(가로선 바로 아래)에 맞춘다
        .set('[data-dark-stack]', { x: darkX, y: darkY }, 0)
        // 1) 블록이 올라가며 가로선 위로 넘어간 줄은 잘려 사라진다
        .to(block, { y: () => -lightPivot.offsetTop, duration: 1 }, 0)
        // 2) 어두운 띠 두 개가 커지며 pivot 줄만 밝게 남긴다
        .fromTo(
          '[data-panel="top"]',
          { clipPath: () => inset(H() * 0.38, H() * 0.62) },
          { clipPath: () => inset(0, H() - maskY()), duration: 0.8, ease: 'power2.inOut' },
          '+=0.15',
        )
        .fromTo(
          '[data-panel="bottom"]',
          { clipPath: () => inset(H() * 0.86, H() * 0.14) },
          { clipPath: () => inset(pivotBottom(), 0), duration: 0.8, ease: 'power2.inOut' },
          '<',
        )
        // 3) 밝은 띠가 pivot 아래 한 줄로 줄었다가 사라진다
        .to(
          '[data-panel="top"]',
          { clipPath: () => inset(0, H() - pivotBottom() + HAIRLINE), duration: 0.5, ease: 'power2.inOut' },
          '+=0.1',
        )
        .to('[data-panel="bottom"]', { clipPath: () => inset(pivotBottom() - HAIRLINE, 0), duration: 0.15 }, '+=0.1')
        // 4) pivot이 한 줄 올라가고, 이어지는 줄은 흐리게 나타났다가 밝아진다
        .to('[data-dark-stack]', { y: () => darkY() - lineH(), duration: 0.6, ease: 'power2.out' })
        .to('[data-follow]', { opacity: 0.35, duration: 0.3, stagger: 0.1 }, '<0.1')
        .to('[data-follow]', { opacity: 1, duration: 0.5, stagger: 0.15 })
        .to({}, { duration: 0.4 })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  if (reduced) {
    return (
      <div className={`${styles.stage} ${styles.static}`}>
        <DarkStack pivot={pivot} follow={follow} />
      </div>
    )
  }

  return (
    <div ref={rootRef} className={styles.root}>
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.lightClip}>
          <p ref={blockRef} className={styles.lightBlock}>
            {lead.map((text) => (
              <span key={text} className={styles.line}>
                {text}
              </span>
            ))}
            <span ref={pivotRef} className={styles.line}>
              {pivot}
            </span>
          </p>
        </div>

        <div className={styles.panel} data-panel="top">
          <DarkStack pivot={pivot} follow={follow} pivotRef={darkPivotRef} />
        </div>
        <div className={styles.panel} data-panel="bottom">
          <DarkStack pivot={pivot} follow={follow} />
        </div>
      </div>
    </div>
  )
}
