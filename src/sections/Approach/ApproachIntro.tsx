import { useLayoutEffect, useRef, type Ref } from 'react'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap, SCRUB } from '../../lib/lenis'
import styles from './ApproachIntro.module.css'

/** 마지막 장면에 머무는 구간 (스크롤 길이 비율) — 빠르게 내려도 끝 장면이 완성된 뒤 넘어간다 */
const HOLD = 0.15
/** 선 두께만큼 남겨 두는 밝은 줄 (px) */
const HAIRLINE = 1

/**
 * 진행률(0~1) 구간표. 글자는 처음부터 끝까지 멈추지 않고 위로 흐르고,
 * 띠·선·이어지는 줄은 그 위에서 겹쳐 진행된다 (santalarch 스크롤 620~1000px 구간).
 */
const PHASE = {
  bands: [0.42, 0.72], // 위·아래 어두운 띠가 생겨 pivot 줄을 감쌀 때까지
  strip: [0.72, 0.84], // 밝은 띠가 pivot 아래 한 줄로 줄어든다
  line: [0.84, 0.88], // 남은 한 줄이 사라진다
  dim: [0.82, 0.92], // 이어지는 줄이 흐리게 나타난다
  bright: [0.92, 1], // 이어지는 줄이 밝아진다
} as const
/** pivot 이 끝까지 올라가는 거리 (줄 높이 배수, 가로선 기준) */
const RISE_LINES = 1
const DIM = 0.35

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const span = (p: number, [a, b]: readonly [number, number]) => clamp01((p - a) / (b - a))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = gsap.parseEase('power2.inOut')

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
 * 문구가 화면에 붙은 채 계속 위로 흐르고, 가운데 가로선을 넘는 줄부터 잘려 사라진다.
 * 흐르는 동안 위·아래 어두운 띠가 커져 마지막 줄(pivot)만 밝은 띠에 남기고, 그 띠가 한 줄로 줄었다 사라진다.
 * 이어지는 줄은 흐리게 나타났다 밝아진다.
 * 모든 요소를 진행률 하나(render)로 그려 단계 사이 멈춤 없이 이어진다.
 */
export default function ApproachIntro({ lead, pivot, follow }: Props) {
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const clipRef = useRef<HTMLDivElement>(null)
  const blockRef = useRef<HTMLParagraphElement>(null)
  const pivotRef = useRef<HTMLSpanElement>(null)
  const darkPivotRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    const clip = clipRef.current
    const block = blockRef.current
    const lightPivot = pivotRef.current
    const darkPivot = darkPivotRef.current
    if (reduced || !root || !stage || !clip || !block || !lightPivot || !darkPivot) return

    const panels = [...stage.querySelectorAll<HTMLElement>('[data-panel]')]
    const [topPanel, bottomPanel] = panels
    const darkStacks = [...stage.querySelectorAll<HTMLElement>('[data-dark-stack]')]
    const followLines = darkStacks.map((s) => [...s.querySelectorAll<HTMLElement>('[data-follow]')])

    // 레이아웃 값 (offset* 는 transform 무시) — 리사이즈 때 다시 잰다
    let H = 0
    let maskY = 0
    let pivotTop = 0
    let lineH = 0
    let darkX = 0
    let darkBase = 0
    const measure = () => {
      H = stage.offsetHeight
      maskY = block.offsetTop
      pivotTop = lightPivot.offsetTop
      lineH = lightPivot.offsetHeight
      darkX = block.offsetLeft + lightPivot.offsetLeft - darkPivot.offsetLeft
      darkBase = maskY + pivotTop - darkPivot.offsetTop
    }

    const render = (p: number) => {
      // 글자는 끝까지 일정한 속도로 오른다: pivot 이 가로선에 닿은 뒤에도 RISE_LINES 줄 더
      const y = -(pivotTop + RISE_LINES * lineH) * p
      const pTop = maskY + pivotTop + y // 화면 기준 pivot 윗변
      const pBottom = pTop + lineH

      block.style.transform = `translate3d(0, ${y}px, 0)`
      // 가로선은 pivot 이 닿은 뒤로는 pivot 윗변을 따라 올라가 pivot 을 자르지 않는다
      clip.style.clipPath = `inset(${Math.min(maskY, pTop)}px 0px 0px 0px)`
      darkStacks.forEach((s) => (s.style.transform = `translate3d(${darkX}px, ${darkBase + y}px, 0)`))

      // 위 띠 [a, b], 아래 띠 [c, d]
      const tb = ease(span(p, PHASE.bands))
      const ts = ease(span(p, PHASE.strip))
      const tl = span(p, PHASE.line)
      const a = lerp(H * 0.38, 0, tb)
      const b = lerp(lerp(H * 0.38, pTop, tb), pBottom - HAIRLINE, ts)
      const c = lerp(lerp(H * 0.86, pBottom, tb), pBottom - HAIRLINE, tl)
      const d = lerp(H * 0.86, H, tb)
      topPanel.style.clipPath = `inset(${a}px 0px ${H - b}px 0px)`
      bottomPanel.style.clipPath = `inset(${c}px 0px ${H - d}px 0px)`

      // 이어지는 줄: 흐리게 → 밝게 (줄마다 조금씩 늦게)
      followLines.forEach((lines) =>
        lines.forEach((el, i) => {
          const lag = i * 0.03
          const dim = span(p - lag, PHASE.dim) * DIM
          const bright = span(p - lag, PHASE.bright)
          el.style.opacity = String(lerp(dim, 1, bright))
        }),
      )
    }

    const state = { p: 0 }
    measure()
    render(0)
    const tween = gsap.to(state, {
      p: 1,
      ease: 'none',
      onUpdate: () => render(Math.min(1, state.p / (1 - HOLD))),
      scrollTrigger: {
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: SCRUB,
        onRefresh: () => {
          measure()
          render(Math.min(1, state.p / (1 - HOLD)))
        },
      },
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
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
        <div ref={clipRef} className={styles.lightClip}>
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
