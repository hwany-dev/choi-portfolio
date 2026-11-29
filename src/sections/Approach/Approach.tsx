import { useSectionRef } from '../../hooks/useActiveSection'
import ApproachCounters from './ApproachCounters'
import ApproachIntro from './ApproachIntro'
import ApproachStatement from './ApproachStatement'
import { APPROACH } from './content'

/** APPROACH (가이드 시트 01): 도입부 문구 전환 → 소개(Quiet 장면) → Play with 카운터(WE 장면) */
export default function Approach() {
  const sectionRef = useSectionRef('approach')

  return (
    <section id="approach" ref={sectionRef}>
      <ApproachIntro lead={APPROACH.lead} pivot={APPROACH.pivot} follow={APPROACH.follow} />
      <ApproachStatement title={APPROACH.title} body={APPROACH.body} />
      <ApproachCounters title={APPROACH.playTitle} label={APPROACH.playLabel} counters={APPROACH.counters} />
    </section>
  )
}
