import { useSiteSettings, useWorks } from '../data/queries'
import { useActiveSection } from '../hooks/useActiveSection'
import { usePageTheme } from '../hooks/usePageTheme'
import { useScrollRestore } from '../hooks/useScrollRestore'
import { SECTIONS } from '../lib/sections'
import Home from '../sections/Home/Home'
import Approach from '../sections/Approach/Approach'
import Profile from '../sections/Profile/Profile'
import Works from '../sections/Works/Works'
import ProjectList from '../sections/ProjectList/ProjectList'
import Contact from '../sections/Contact/Contact'
import LoopEnd from '../sections/LoopEnd/LoopEnd'
import PlusReveal from '../components/transitions/PlusReveal'
import BarReveal from '../components/transitions/BarReveal'
import WeDo from '../sections/WeDo/WeDo'

/** 바 전환 가운데 라벨 (가이드 시트 02) */
const FEATURED_LABEL = ['Featured', 'Projects'] as const

/** 원페이지: HOME → APPROACH → WORKS → PROJECT LIST → PROFILE(어두움) → '+' 전환 → CONTACT → (무한 루프) */
export default function HomePage() {
  const settings = useSiteSettings()
  const works = useWorks()
  const { restored } = useScrollRestore(!settings.isPending && !works.isPending)

  // 섹션 경계가 화면 가운데를 지나면 페이지 전체가 그 섹션 테마로 부드럽게 바뀐다
  const active = useActiveSection()
  usePageTheme(SECTIONS.find((s) => s.id === active)?.theme ?? 'light')

  return (
    <>
      <main>
        <Home />
        <Approach />
        <BarReveal lines={FEATURED_LABEL} next="works" />
        <Works initial={restored} />
        <WeDo />
        <ProjectList />
        <Profile />
        <PlusReveal next="contact" />
        <Contact />
      </main>
      <LoopEnd />
    </>
  )
}
