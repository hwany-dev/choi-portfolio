import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useWorks } from '../../data/queries'
import { buildCategories, formatCategory, normalizeCategory } from '../../data/parse'
import type { Work } from '../../data/types'
import { useSectionRef } from '../../hooks/useActiveSection'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { ScrollTrigger } from '../../lib/lenis'
import { saveWorksReturn, worksView } from '../../lib/worksReturn'
import { holdInPlace } from '../../lib/scrollAnchor'
import GridLines from '../../components/GridLines/GridLines'
import WordReveal from '../../components/WordReveal/WordReveal'
import styles from './ProjectList.module.css'

/** 화면 중앙에서 이 거리(뷰포트 높이 비율)만큼 멀어지면 최소 opacity */
const FOCUS_RANGE = 0.45
const MIN_OPACITY = 0.35

interface YearGroup {
  year: number
  works: Work[]
}

/** 정렬된 works를 연도별로 묶는다 (최신순 유지) */
function groupByYear(works: readonly Work[]): YearGroup[] {
  const groups: YearGroup[] = []
  for (const w of works) {
    const last = groups[groups.length - 1]
    if (last?.year === w.year) last.works.push(w)
    else groups.push({ year: w.year, works: [w] })
  }
  return groups
}

/** 아코디언 패널 전환 시간 (ms) — CSS --dur-accordion 에서 읽는다 */
function accordionMs(el: HTMLElement) {
  return parseFloat(getComputedStyle(el).getPropertyValue('--dur-accordion')) * 1000 || 0
}

interface CategoryGroup {
  key: string
  label: string
  years: YearGroup[]
}

function ThinPlus() {
  return (
    <svg className={styles.plus} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d="M10 0v20M0 10h20" stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/**
 * PROJECT LIST (가이드 시트 03, santalarch Process 아코디언).
 * 카테고리 행(큰 제목 + '+')을 누르면 그 카테고리의 이력이 연도별 '연도  제목' 줄로 펼쳐진다.
 * 모든 카테고리가 펼쳐진 채 시작하고 각각 따로 접고 펼 수 있다. 화면 가운데에 가까운 행일수록 밝다.
 */
export default function ProjectList() {
  const { data: works, isPending, isError } = useWorks()
  const reduced = usePrefersReducedMotion()
  const location = useLocation()
  const listRef = useRef<HTMLDivElement>(null)
  const sectionRef = useSectionRef('project-list')

  const groups = useMemo<CategoryGroup[]>(
    () =>
      works
        ? buildCategories(works).map((c) => ({
            key: c.key,
            label: formatCategory(c.label),
            years: groupByYear(works.filter((w) => normalizeCategory(w.category) === c.key)),
          }))
        : [],
    [works],
  )
  // 의뢰인 요청(2026-11-29): 모든 카테고리가 펼쳐진 채 시작하고, 각각 따로 접고 펼 수 있다.
  // 접은 것만 기억하므로 새 카테고리도 펼쳐진 채 나타난다
  const [closed, setClosed] = useState<ReadonlySet<string>>(() => new Set())
  const toggle = (key: string, head: HTMLElement) => {
    // 위 카테고리가 접히는 동안 누른 제목이 끌려 올라가지 않게 제자리에 붙잡는다 (패널 전환 시간 + 여유)
    if (!reduced) holdInPlace(head, accordionMs(head) + 100)
    setClosed((prev) => {
      const next = new Set(prev)
      if (!next.delete(key)) next.add(key)
      return next
    })
  }
  const years = works?.map((w) => w.year) ?? []
  const intro = works?.length
    ? `Project List\n${Math.min(...years)} — ${Math.max(...years)}\n${works.length} projects`
    : 'Project List'

  // 화면 세로 중앙에 가까운 행일수록 밝게 (scrub)
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list || reduced || !works) return
    const rows = [...list.querySelectorAll<HTMLElement>('[data-row]')]
    let centers: number[] = []

    const cache = () => {
      centers = rows.map((r) => {
        const b = r.getBoundingClientRect()
        return b.top + window.scrollY + b.height / 2
      })
    }
    const update = () => {
      const mid = window.scrollY + window.innerHeight / 2
      const range = window.innerHeight * FOCUS_RANGE
      rows.forEach((r, i) => {
        const d = Math.min(1, Math.abs(centers[i] - mid) / range)
        r.style.opacity = String(1 - (1 - MIN_OPACITY) * d)
      })
    }

    const trigger = ScrollTrigger.create({
      trigger: list,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: update,
      onRefresh: () => {
        cache()
        update()
      },
    })
    cache()
    update()
    return () => {
      trigger.kill()
      rows.forEach((r) => (r.style.opacity = ''))
    }
  }, [works, reduced])

  // 상세로 가기 직전 위치 저장 → 뒤로가기/Back to Works 시 이 위치로 복귀
  const onOpen = useCallback(
    () => saveWorksReturn({ key: location.key, scrollY: window.scrollY, ...worksView.get() }),
    [location.key],
  )

  return (
    <section id="project-list" ref={sectionRef} className={`grid ${styles.section}`} data-anchor>
      <GridLines />

      <div className={styles.aside}>
        <WordReveal key={intro} text={intro} className={styles.intro} />
      </div>

      <div ref={listRef} className={styles.list}>
        {isPending && <div className={styles.skeleton} />}
        {isError && <p className={styles.message}>프로젝트를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</p>}

        {groups.map((g) => {
          const isOpen = !closed.has(g.key)
          const panelId = `project-list-${g.key.replace(/\s+/g, '-').toLowerCase()}`
          return (
            <div key={g.key} data-row className={styles.row} data-open={isOpen}>
              <h3>
                <button
                  type="button"
                  className={styles.head}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  data-cursor="hover"
                  onClick={(e) => toggle(g.key, e.currentTarget)}
                >
                  <span className={styles.title}>{g.label}</span>
                  <ThinPlus />
                </button>
              </h3>
              <div id={panelId} className={styles.panel} inert={!isOpen}>
                <div className={styles.panelInner}>
                  {g.years.map((y) => (
                    <ul key={y.year} className={styles.yearGroup}>
                      {y.works.map((w) => (
                        <li key={w.id}>
                          <Link to={`/works/${w.id}`} className={styles.entry} onClick={onOpen}>
                            <span className={styles.entryYear}>{w.year}</span>
                            <span className={styles.entryTitle}>{w.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
