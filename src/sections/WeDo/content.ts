/**
 * WE DO 문구 — 가이드 시트 02 탭 원문 그대로 (의뢰인 확정 후 Firestore 로 이전).
 * category: 클릭 시 WORKS에서 켤 카테고리 (works.category 값, 대소문자 무관)
 */
export const WE_DO = {
  title: 'WORKS', // 의뢰인 요청(2026-11-29): 'WE DO' → 'WORKS'
  items: [
    { keyword: 'Operation', text: 'End-to-end execution turning complex plans into seamless reality.', category: 'COMMUNITY' },
    { keyword: 'Marketing', text: 'Strategic brand stories translated into impactful cultural moments.', category: 'BTL' },
    { keyword: 'Branding', text: 'Core identity defined with clarity to shape distinct narratives.', category: 'POP UP' },
    { keyword: 'Exhibition', text: 'Curated spatial narratives connecting ideas, objects, and audiences.', category: 'EXHIBITION' },
    { keyword: 'Arts', text: 'Creative perspectives bridged across genres into public experience.', category: 'PERFORMANCE' },
  ],
} as const

export type WeDoItem = (typeof WE_DO.items)[number]
