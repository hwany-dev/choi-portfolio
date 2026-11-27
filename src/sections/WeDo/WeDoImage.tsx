import { useMemo, useState } from 'react'
import { useWorkCover, useWorks } from '../../data/queries'
import { normalizeCategory } from '../../data/parse'
import Img from '../../components/Img/Img'

interface Props {
  category: string
  className?: string
  imgClassName?: string
}

/**
 * 카테고리 대표 사진 = 사진이 있는 가장 최신 프로젝트의 대표 이미지 (works 는 이미 최신순 정렬).
 * 최신 프로젝트에 사진이 없으면 다음 프로젝트로 넘어간다.
 */
export default function WeDoImage({ category, className, imgClassName }: Props) {
  const { data: works } = useWorks()
  const candidates = useMemo(
    () => (works ?? []).filter((w) => normalizeCategory(w.category) === normalizeCategory(category)),
    [works, category],
  )
  const [index, setIndex] = useState(0)
  const work = candidates[index]
  const { data: cover, isFetched } = useWorkCover(work?.id ?? '', Boolean(work))

  // 사진이 없다고 확인된 후보는 건너뛴다 (렌더 중 동기화)
  if (work && isFetched && !cover && index < candidates.length - 1) setIndex(index + 1)

  // 목록·사진 URL을 아직 모르면 undefined(skeleton), 사진 있는 프로젝트가 하나도 없으면 null(대체 텍스트)
  const src = !works ? undefined : !work ? null : isFetched ? (cover ?? null) : undefined
  return (
    <Img src={src} alt={work?.title ?? category} ratio="var(--wedo-image-ratio)" className={className} imgClassName={imgClassName} />
  )
}
