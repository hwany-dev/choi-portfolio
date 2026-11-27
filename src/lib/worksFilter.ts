import { createStore } from './store'

/**
 * 다른 섹션(WE DO 키워드 등)에서 WORKS 필터를 켜 달라는 요청.
 * WORKS가 읽으면 null 로 되돌린다. 값은 정규화된 카테고리 키(trim + uppercase).
 */
export const worksFilterRequest = createStore<string | null>(null)
