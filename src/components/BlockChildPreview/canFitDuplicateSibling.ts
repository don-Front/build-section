import type { BlockChild } from '../../types/blockChild'

export function canFitDuplicateSibling(
  el: HTMLElement,
  layout: 'row' | 'column',
  node: BlockChild,
): boolean {
  if (layout === 'column') return true

  const parent = el.parentElement
  if (!parent) return false

  const ps = getComputedStyle(parent)
  const gap = parseFloat(ps.gap || ps.columnGap || '0') || 0
  const pl = parseFloat(ps.paddingLeft) || 0
  const pr = parseFloat(ps.paddingRight) || 0
  const innerW = parent.clientWidth - pl - pr

  const top = el.offsetTop
  const rowSiblings = [...parent.children].filter(
    (c) => Math.abs((c as HTMLElement).offsetTop - top) < 2,
  ) as HTMLElement[]

  const rowWidth =
    rowSiblings.reduce((sum, c) => sum + c.offsetWidth, 0) +
    gap * Math.max(0, rowSiblings.length - 1)

  const w =
    node.widthPx ?? (Number.isFinite(el.offsetWidth) && el.offsetWidth > 0 ? el.offsetWidth : 40)

  return rowWidth + gap + w <= innerW + 0.5
}
