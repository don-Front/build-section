/** Доступная область внутри родителя (с учётом padding), без выхода за скролл-область предпросмотра */
export function getParentContentMax(el: HTMLElement): { maxW: number; maxH: number } {
  const parent = el.parentElement
  if (!parent) {
    return { maxW: Number.POSITIVE_INFINITY, maxH: Number.POSITIVE_INFINITY }
  }

  const s = getComputedStyle(parent)
  const pl = parseFloat(s.paddingLeft) || 0
  const pr = parseFloat(s.paddingRight) || 0
  const pt = parseFloat(s.paddingTop) || 0
  const pb = parseFloat(s.paddingBottom) || 0
  let maxW = Math.max(0, parent.clientWidth - pl - pr)
  let maxH = Math.max(0, parent.clientHeight - pt - pb)

  const scrollRoot = parent.closest('[data-preview-scroll]')
  if (scrollRoot && parent.hasAttribute('data-preview-nodes')) {
    const rs = getComputedStyle(scrollRoot)
    const rpt = parseFloat(rs.paddingTop) || 0
    const rpb = parseFloat(rs.paddingBottom) || 0
    const capH = Math.max(0, scrollRoot.clientHeight - rpt - rpb)
    maxH = capH
  }

  return { maxW, maxH }
}
