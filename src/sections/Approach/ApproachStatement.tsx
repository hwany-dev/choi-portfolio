import LineReveal from '../../components/LineReveal/LineReveal'
import WordReveal from '../../components/WordReveal/WordReveal'
import styles from './ApproachStatement.module.css'

/** APPROACH 3막 (santalarch 'Quiet' 가치 화면): 왼쪽 큰 단어 + 오른쪽 소개 문단 단어 reveal */
export default function ApproachStatement({ title, body }: { title: string; body: string }) {
  return (
    <div className={`grid ${styles.statement}`}>
      <LineReveal as="h2" text={title} className={styles.title} />
      <WordReveal text={body} className={`col-content ${styles.body}`} />
    </div>
  )
}
