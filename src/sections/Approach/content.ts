/**
 * APPROACH 문구 — 가이드 시트 01 탭 원문 그대로.
 * 의뢰인 확인 전까지 코드에 둔다 (확정되면 settings/site 로 옮겨 콘솔에서 편집).
 */
export const APPROACH = {
  /** 1막(밝은 화면): 줄 단위로 쌓이는 문구. 마지막 줄이 2막으로 이어지는 pivot */
  lead: ['Creative Bridges', 'Open'],
  pivot: 'Possibilities',
  /** 2막(어두운 화면): pivot 아래로 이어지는 줄. 첫 줄은 들여쓴다 */
  follow: ['Become', 'Experience'],

  title: 'Approach',
  body: `익숙한 시장에서도 새로운 기회의 접점을 발견합니다.
낯선 세계를 향했던 이브의 호기심처럼, 브랜드의 맥락을 읽고 서로 다른 영역을 연결합니다.
본질에 집중한 해석으로 고유한 콘셉트를 도출하고, 이를 콘텐츠와 오프라인 경험으로 구현합니다.
발견에서 실행으로. 새로운 연결을 실질적인 브랜드 가치로 만듭니다.`,

  /** santalarch 'WE'(큰 글자) · 'Our Approach'(작은 라벨) 자리 */
  playTitle: 'Play\nwith',
  playLabel: 'Connection',
  counters: [
    { value: 124, label: 'BRANDS' },
    { value: 117, label: 'CREATORS' },
    { value: 43, label: 'F&B' },
    { value: 66, label: 'PROJECTS' },
  ],
} as const
