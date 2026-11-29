/**
 * santalarch 히어로 → 도입부의 '회전하는 마스크'.
 * 화면 가운데를 지나는 경계선이 스크롤에 따라 가파른 사선(-123°)에서 수평(0°)으로 돌고,
 * 경계선 한쪽(처음엔 오른쪽 위, 끝엔 아래쪽)만 보인다.
 * 각도는 CSS linear-gradient 각도와 같은 기준(0° = 위쪽, 시계 방향)으로 다룬다.
 */

const RAD = Math.PI / 180

/**
 * 맨 위(스크롤 0)의 경계선 각도 = 화면 대각선(왼쪽 위 → 오른쪽 아래).
 * santalarch 실측: 857px 화면에서 0px -149.5°(대각선) → 100px -123° → 557px 0°, 일정한 속도.
 */
export function startAngle(vw: number, vh: number): number {
  return -(180 - Math.atan2(vh, vw) / RAD)
}

/** 반평면을 다각형으로 그릴 때 쓰는 충분히 먼 거리 (px) */
const FAR = 20000

/**
 * 진행률(0~1) → 경계 각도. 경계선을 그리는 가로 선은 이 각도 그대로 rotate 하면 된다
 * (경계선 방향 = (cos θ, sin θ)).
 */
export function maskAngle(progress: number, start: number): number {
  return start * (1 - Math.min(1, Math.max(0, progress)))
}

/** gradient 진행 방향 단위벡터 (화면 좌표: x 오른쪽, y 아래) */
function direction(angle: number) {
  return { x: Math.sin(angle * RAD), y: -Math.cos(angle * RAD) }
}

/**
 * 요소 기준 clip-path polygon: 화면 가운데를 지나는 경계선의 '보이는 쪽' 반평면.
 * rect = 요소의 getBoundingClientRect(), vw·vh = 뷰포트 크기
 */
export function halfPlaneClip(rect: DOMRect, angle: number, vw: number, vh: number): string {
  const d = direction(angle)
  const t = { x: -d.y, y: d.x } // 경계선 방향
  const cx = vw / 2 - rect.left
  const cy = vh / 2 - rect.top
  const pts = [
    [cx + t.x * FAR, cy + t.y * FAR],
    [cx - t.x * FAR, cy - t.y * FAR],
    [cx - t.x * FAR - d.x * FAR, cy - t.y * FAR - d.y * FAR],
    [cx + t.x * FAR - d.x * FAR, cy + t.y * FAR - d.y * FAR],
  ]
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ')})`
}
