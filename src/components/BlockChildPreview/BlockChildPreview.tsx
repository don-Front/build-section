import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { type BlockChild, resolveContainerBackgroundHex } from '../../types/blockChild'
import { canFitDuplicateSibling } from './canFitDuplicateSibling'
import { getParentContentMax } from './parentBounds'
import styles from './BlockChildPreview.module.scss'

const MIN_W = 40
const MIN_H = 28

type LayoutMode = 'column' | 'row'

type BlockChildPreviewProps = {
  node: BlockChild
  selectedId: string | null
  onSelect: (id: string) => void
  onDimensionsChange: (id: string, size: Partial<{ widthPx: number; heightPx: number }>) => void
  onLiveSizeChange: (id: string, width: number, height: number) => void
  onDuplicateSibling?: (sourceId: string) => void
  layout?: LayoutMode
}

export function BlockChildPreview({
  node,
  selectedId,
  onSelect,
  onDimensionsChange,
  onLiveSizeChange,
  onDuplicateSibling,
  layout = 'column',
}: BlockChildPreviewProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)

  const selected = selectedId === node.id

  useEffect(() => {
    const el = wrapperRef.current
    if (!el || !selected) return
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      const w = entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width
      const h = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height
      onLiveSizeChange(node.id, w, h)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [selected, node.id, onLiveSizeChange])

  const clampToParent = useCallback(() => {
    const el = wrapperRef.current
    if (!el) return
    if (node.widthPx == null && node.heightPx == null) return
    const { maxW, maxH } = getParentContentMax(el)
    const patch: Partial<{ widthPx: number; heightPx: number }> = {}
    if (node.widthPx != null) {
      const nw = Math.max(MIN_W, Math.min(node.widthPx, maxW))
      if (nw !== node.widthPx) patch.widthPx = nw
    }
    if (node.heightPx != null) {
      const nh = Math.max(MIN_H, Math.min(node.heightPx, maxH))
      if (nh !== node.heightPx) patch.heightPx = nh
    }
    if (Object.keys(patch).length > 0) {
      onDimensionsChange(node.id, patch)
    }
  }, [node.id, node.widthPx, node.heightPx, onDimensionsChange])

  useLayoutEffect(() => {
    const el = wrapperRef.current
    if (!el || (node.widthPx == null && node.heightPx == null)) return

    const ro = new ResizeObserver(() => {
      clampToParent()
    })
    const parent = el.parentElement
    if (parent) ro.observe(parent)
    const scrollRoot = el.closest('[data-preview-scroll]')
    if (scrollRoot) ro.observe(scrollRoot)
    clampToParent()
    return () => ro.disconnect()
  }, [node.widthPx, node.heightPx, node.id, clampToParent])

  const handleResizePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation()
      e.preventDefault()
      const raw = e.currentTarget.getAttribute('data-edge')
      if (raw !== 'e' && raw !== 's' && raw !== 'se') return
      const edge = raw
      const el = wrapperRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const startW = node.widthPx ?? rect.width
      const startH = node.heightPx ?? rect.height
      const session = {
        edge,
        startX: e.clientX,
        startY: e.clientY,
        startW,
        startH,
      }

      const onMove = (ev: PointerEvent) => {
        const elMove = wrapperRef.current
        if (!elMove) return
        const { maxW, maxH } = getParentContentMax(elMove)
        const dx = ev.clientX - session.startX
        const dy = ev.clientY - session.startY
        let w = session.startW
        let h = session.startH
        if (session.edge === 'e' || session.edge === 'se') w = Math.max(MIN_W, session.startW + dx)
        if (session.edge === 's' || session.edge === 'se') h = Math.max(MIN_H, session.startH + dy)
        w = Math.max(MIN_W, Math.min(w, maxW))
        h = Math.max(MIN_H, Math.min(h, maxH))
        onDimensionsChange(node.id, { widthPx: Math.round(w), heightPx: Math.round(h) })
      }

      const onUp = () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
      }

      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    },
    [node.id, node.widthPx, node.heightPx, onDimensionsChange],
  )

  const boxStyle: CSSProperties = {
    width: node.widthPx != null ? `${node.widthPx}px` : undefined,
    height: node.heightPx != null ? `${node.heightPx}px` : undefined,
  }

  const onItemClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-resize-handle]')) return
    e.stopPropagation()
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault()
      const el = wrapperRef.current
      if (!el || !onDuplicateSibling) return
      if (!canFitDuplicateSibling(el, layout, node)) return
      onDuplicateSibling(node.id)
      return
    }
    onSelect(node.id)
  }

  const itemClassName =
    layout === 'row' ? `${styles.item} ${styles.itemRow}` : `${styles.item} ${styles.itemColumn}`

  const resizeButtons = selected ? (
    <>
      <button
        type="button"
        data-resize-handle
        data-edge="e"
        className={styles.handleE}
        aria-label="Изменить ширину"
        onPointerDown={handleResizePointerDown}
      />
      <button
        type="button"
        data-resize-handle
        data-edge="s"
        className={styles.handleS}
        aria-label="Изменить высоту"
        onPointerDown={handleResizePointerDown}
      />
      <button
        type="button"
        data-resize-handle
        data-edge="se"
        className={styles.handleSe}
        aria-label="Изменить ширину и высоту"
        onPointerDown={handleResizePointerDown}
      />
    </>
  ) : null

  if (node.type === 'text') {
    return (
      <div
        ref={wrapperRef}
        className={itemClassName}
        style={boxStyle}
        data-type="text"
        data-selected={selected || undefined}
        onClick={onItemClick}
        role="presentation"
      >
        <p className={styles.text}>{node.text}</p>
        {resizeButtons}
      </div>
    )
  }

  if (node.type === 'image') {
    const hasSrc = node.src.trim().length > 0
    return (
      <div
        ref={wrapperRef}
        className={itemClassName}
        style={boxStyle}
        data-type="image"
        data-selected={selected || undefined}
        onClick={onItemClick}
        role="presentation"
      >
        <figure className={styles.figure}>
          {hasSrc ? (
            <img
              className={styles.img}
              src={node.src}
              alt={node.alt || ''}
              loading="lazy"
              draggable={false}
            />
          ) : (
            <div className={styles.imgPlaceholder} role="img" aria-label="Нет адреса картинки">
              <span className={styles.imgPlaceholderLabel}>IMG</span>
            </div>
          )}
        </figure>
        {resizeButtons}
      </div>
    )
  }

  const containerBg = resolveContainerBackgroundHex(node.backgroundHex)

  return (
    <div
      ref={wrapperRef}
      className={itemClassName}
      style={{ ...boxStyle, backgroundColor: containerBg }}
      data-type="container"
      data-selected={selected || undefined}
      onClick={onItemClick}
      role="presentation"
    >
      <div className={styles.container}>
        {node.children.length === 0 ? (
          <p className={styles.containerEmpty}>Пустой контейнер</p>
        ) : (
          node.children.map((ch) => (
            <BlockChildPreview
              key={ch.id}
              node={ch}
              selectedId={selectedId}
              onSelect={onSelect}
              onDimensionsChange={onDimensionsChange}
              onLiveSizeChange={onLiveSizeChange}
              onDuplicateSibling={onDuplicateSibling}
              layout="row"
            />
          ))
        )}
      </div>
      {resizeButtons}
    </div>
  )
}
