import { useSectionRef } from '../../hooks/useActiveSection'
import ApproachCounters from './ApproachCounters'
import ApproachIntro from './ApproachIntro'
import ApproachStatement from './ApproachStatement'
import { APPROACH } from './content'

/** APPROACH (가이드 시트 01): 문구 전환(pin) → 소개 문단 → Play with 카운터 */
export default function Approach() {
  const sectionRef = useSectionRef('approach')

  return (
    <section id="approach" ref={sectionRef}>
      <ApproachIntro lead={APPROACH.lead} pivot={APPROACH.pivot} follow={APPROACH.follow} />
      <ApproachStatement title={APPROACH.title} body={APPROACH.body} />
      <ApproachCounters label={APPROACH.countersLabel} title={APPROACH.countersTitle} counters={APPROACH.counters} />
    </section>
  )
}
