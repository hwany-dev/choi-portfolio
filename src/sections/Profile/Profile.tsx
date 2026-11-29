import { useCallback, useLayoutEffect, useRef } from 'react'
import { useSiteSettings } from '../../data/queries'
import { useSectionRef } from '../../hooks/useActiveSection'
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery'
import { gsap } from '../../lib/lenis'
import { resolveImage } from '../../lib/storage'
import GridLines from '../../components/GridLines/GridLines'
import Img from '../../components/Img/Img'
import SectionLabel from '../../components/SectionLabel/SectionLabel'
import WordReveal from '../../components/WordReveal/WordReveal'
import styles from './Profile.module.css'

/**
 * PROFILE (가이드 시트 Profile, santalarch Company): PROJECT LIST 에서 이어지는 어두운 화면.
 * ① 위쪽 가운데 작은 소개글(단어 reveal) ② 그 아래 가운데 흑백 사진 한 장 + 이름(밝게)·직함(회색).
 */
export default function Profile() {
  const { data: settings } = useSiteSettings()
  const reduced = usePrefersReducedMotion()
  const sectionEl = useRef<HTMLElement | null>(null)
  const register = useSectionRef('profile')
  const sectionRef = useCallback(
    (el: HTMLElement | null) => {
      sectionEl.current = el
      return register(el)
    },
    [register],
  )

  const ready = Boolean(settings)

  useLayoutEffect(() => {
    const section = sectionEl.current
    if (!ready || reduced || !section) return
    const ctx = gsap.context(() => {
      // 사진: 아래 → 위 clip reveal + 살짝 줌아웃
      gsap.fromTo(
        '[data-photo]',
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: { trigger: '[data-photo]', start: 'top 85%', once: true },
        },
      )
      const img = section.querySelector('[data-photo] img')
      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.15 },
          { scale: 1, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: img, start: 'top 85%', once: true } },
        )
      }
      // 이름·직함: 아래에서 올라옴
      gsap.from('[data-meta]', {
        y: 40,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '[data-meta]', start: 'top 85%', once: true },
      })
    }, section)
    return () => ctx.revert()
  }, [ready, reduced])

  const name = settings?.profileName
  const photo = resolveImage(settings?.profileImage)

  return (
    <section id="profile" ref={sectionRef} className={`grid ${styles.profile}`}>
      <GridLines />
      <SectionLabel className={styles.label}>Profile</SectionLabel>

      {settings?.profileBio && <WordReveal text={settings.profileBio} className={styles.bio} />}

      <figure className={styles.card}>
        {settings && (
          <div data-photo className={styles.photoWrap}>
            <Img src={photo} alt={name ?? 'Profile'} ratio="var(--profile-ratio)" imgClassName={styles.photo} />
          </div>
        )}
        {(name || settings?.profileRole || settings?.instagramUrl) && (
          <figcaption className={styles.meta}>
            {name && <p data-meta>{name}</p>}
            {settings?.profileRole && (
              <p data-meta className={styles.role}>
                {settings.profileRole}
              </p>
            )}
            {settings?.instagramUrl && (
              <a
                data-meta
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.instagram}
              >
                Instagram ↗
              </a>
            )}
          </figcaption>
        )}
      </figure>
    </section>
  )
}
