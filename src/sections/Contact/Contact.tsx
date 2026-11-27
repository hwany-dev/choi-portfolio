import { useCallback } from 'react'
import { useSiteSettings } from '../../data/queries'
import { useSectionRef } from '../../hooks/useActiveSection'
import { scrollToSection } from '../../lib/navigation'
import GridLines from '../../components/GridLines/GridLines'
import LineReveal from '../../components/LineReveal/LineReveal'
import { CONTACT } from './content'
import styles from './Contact.module.css'

/** CONTACT (가이드 시트 04, santalarch Contact): 왼쪽 밑줄 'Let's Talk' + 컬럼에 맞춘 연락처 + 하단 정보 줄 */
export default function Contact() {
  const { data: settings } = useSiteSettings()
  const sectionRef = useSectionRef('contact')
  const toIntro = useCallback(() => scrollToSection('approach'), [])
  const email = settings?.email
  const instagramUrl = settings?.instagramUrl
  const title = settings?.siteTitle

  return (
    <section id="contact" ref={sectionRef} className={`grid ${styles.contact}`}>
      <GridLines />

      {email ? (
        <a href={`mailto:${email}`} className={styles.title}>
          <LineReveal as="span" text={CONTACT.title} />
        </a>
      ) : (
        <LineReveal as="h2" text={CONTACT.title} className={styles.title} />
      )}

      {email && (
        <dl className={`${styles.item} ${styles.email}`}>
          <dt>Email</dt>
          <dd>
            <a href={`mailto:${email}`}>{email}</a>
          </dd>
        </dl>
      )}

      <dl className={`${styles.item} ${styles.address}`}>
        <dt>Address</dt>
        <dd>{CONTACT.address}</dd>
      </dl>

      <dl className={`${styles.item} ${styles.instagram}`}>
        <dt>Instagram</dt>
        <dd>
          {CONTACT.instagramLead}{' '}
          {instagramUrl ? (
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className={styles.link}>
              {CONTACT.instagramLinkText}
            </a>
          ) : (
            CONTACT.instagramLinkText
          )}
        </dd>
      </dl>

      <div className={styles.bottom}>
        {title && (
          <p className={styles.copyright}>
            © {new Date().getFullYear()} {title}
          </p>
        )}
        <button type="button" className={styles.toIntro} onClick={toIntro}>
          {CONTACT.backToIntro}
        </button>
      </div>
    </section>
  )
}
