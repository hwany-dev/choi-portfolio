import { normalizeCategory } from '../../data/parse'
import { worksFilterRequest } from '../../lib/worksFilter'
import type { WeDoItem } from './content'

/** 키워드·사진 클릭 → 위 WORKS 그리드로 올라가 해당 카테고리 필터를 켠다 */
export function openCategory(item: WeDoItem) {
  worksFilterRequest.set(normalizeCategory(item.category))
}
