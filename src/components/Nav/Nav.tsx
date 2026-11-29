import { useLayoutEffect, useRef, type MouseEvent } from 'react'
import { useActiveSection } from '../../hooks/useActiveSection'
import { ScrollTrigger } from '../../lib/lenis'
import { menuOpen, navPinned, navSuppressed } from '../../lib/navigation'
import { useGoToSection } from '../../hooks/useGoToSection'
import { NAV_SECTIONS, type NavSectionId } from '../../lib/sections'
import PlusIcon from './PlusIcon'
import { useNavProgress } from './useNavProgress'
import styles from './Nav.module.css'

/** 탭 시작 컬럼 (grid.css의 --col-nav-*) */
const NAV_COLUMN: Record<NavSectionId, string> = {
  approach: 'var(--col-nav-approach)',
  works: 'var(--col-nav-works)',
  'project-list': 'var(--col-nav-list)',
  profile: 'var(--col-nav-profile)',
  contact: 'var(--col-nav-contact)',
}

interface Props {
  /**
   * inline: HOME 워드마크 아래 문서 흐름 안 / fixed: 상단에 닿은 뒤 FixedLayer에서 (difference blend)
   * mirror: 무한 루프 끝의 히어로 복제 화면용. 모양만 같고 동작·접근성 트리에서 빠진다
   */
  variant: 'inline' | 'fixed' | 'mirror'
}

export default function Nav({ variant }: Props) {
  const ref = useRef<HTMLElement>(null)
  const isFixed = variant === 'fixed'
  const isMirror = variant === 'mirror'
  const active = useActiveSection()
  const pinned = navPinned.useValue()
  const suppressed = navSuppressed.useValue()
  const open = menuOpen.useValue()
  const goTo = useGoToSection()

  // inline 내비가 화면 상단에 닿으면 pinned → 고정 내비로 교체
  // (isActive는 페이지 맨 끝(end)에 닿으면 false가 되므로 progress로 판정)
  useLayoutEffect(() => {
    const el = ref.current
    if (variant !== 'inline' || !el) return
    const sync = (self: ScrollTrigger) => navPinned.set(self.progress > 0)
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'max',
      onUpdate: sync,
      onRefresh: sync,
    })
    sync(trigger)
    return () => {
      trigger.kill()
      navPinned.set(false)
    }
  }, [variant])

  useNavProgress(ref, isFixed)

  const hidden = isMirror ? false : isFixed ? !pinned || suppressed : pinned
  const inert = hidden || isMirror
  const onTab = (id: NavSectionId) => (e: MouseEvent) => {
    e.preventDefault()
    goTo(id)
  }

  return (
    <nav
      ref={ref}
      className={`${styles.nav} ${isFixed ? styles.fixed : ''}`}
      data-hidden={hidden}
      aria-label="Main"
      aria-hidden={inert || undefined}
      inert={inert}
    >
      <button type="button" className={styles.plus} onClick={() => goTo('home')} aria-label="Back to top">
        <PlusIcon />
      </button>

      {NAV_SECTIONS.map((s) => (
        <a
          key={s.id}
          href={`/#${s.id}`}
          className={styles.item}
          style={{ gridColumnStart: NAV_COLUMN[s.id] }}
          data-active={active === s.id}
          aria-current={active === s.id ? 'location' : undefined}
          data-nav-tick
          onClick={onTab(s.id)}
        >
          {s.label}
        </a>
      ))}

      <button
        type="button"
        className={styles.menuButton}
        onClick={() => menuOpen.set(true)}
        aria-expanded={open}
        aria-controls="mobile-menu"
      >
        Menu
      </button>

      {/* 복제 화면은 맨 위(진행 0) 상태와 같아야 하므로 진행 라인을 갱신 대상에서 뺀다 */}
      <span className={styles.progress} data-nav-progress={isMirror ? undefined : ''} aria-hidden="true" />
    </nav>
  )
}
