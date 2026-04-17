import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { BlockChild, ChildElementKind } from '../../types/blockChild'
import {
  appendChildToParent,
  cloneBlockChildDeep,
  createBlockChild,
  findNodeById,
  insertSiblingAfter,
  removeChildById,
  resolveContainerBackgroundHex,
  updateContainerById,
  updateDimensionsById,
} from '../../types/blockChild'
import type { BlockKind } from '../../types/blockKind'
import { ContainerBackgroundHexField } from '../../UI/ContainerBackgroundHexField/ContainerBackgroundHexField'
import { BlockElementsEditor } from '../BlockElementsEditor/BlockElementsEditor'
import { BlockLivePreview } from '../BlockLivePreview/BlockLivePreview'
import { ChildElementModal } from '../ChildElementModal/ChildElementModal'
import styles from './BlockEditorWorkspace.module.scss'

const LEFT_MIN_PCT = 12
const LEFT_MAX_PCT = 40
const DEFAULT_LEFT_PCT = 18

const RIGHT_MIN_PCT = 22
const RIGHT_MAX_PCT = 50
const DEFAULT_RIGHT_PCT = 34

export const EDITOR_PREVIEW_HINT =
  'Добавляйте текст, контейнеры и картинки — изменения видны в центральной области предпросмотра.'

export type BlockEditorWorkspaceHandle = {
  openAddElementModal: () => void
}

function nextId() {
  return globalThis.crypto?.randomUUID?.() ?? String(Date.now())
}

type ElementsUpdater = BlockChild[] | ((prev: BlockChild[]) => BlockChild[])

type BlockEditorWorkspaceProps = {
  kind: BlockKind
  elements: BlockChild[]
  onElementsChange: (updater: ElementsUpdater) => void
}

type Dragging = null | 'left' | 'right'

export const BlockEditorWorkspace = forwardRef<BlockEditorWorkspaceHandle, BlockEditorWorkspaceProps>(
  function BlockEditorWorkspace({ kind, elements, onElementsChange }, ref) {
    const containerRef = useRef<HTMLDivElement>(null)
    const [leftPercent, setLeftPercent] = useState(DEFAULT_LEFT_PCT)
    const [rightPercent, setRightPercent] = useState(DEFAULT_RIGHT_PCT)
    const [dragging, setDragging] = useState<Dragging>(null)
    const [childModalOpen, setChildModalOpen] = useState(false)
    const [addToParentId, setAddToParentId] = useState<string | null>(null)
    const [selectedElementId, setSelectedElementId] = useState<string | null>(null)
    const [liveSize, setLiveSize] = useState<{ w: number; h: number } | null>(null)

    const effectiveSelectedId =
      selectedElementId && findNodeById(elements, selectedElementId) ? selectedElementId : null

    const selectedNode = effectiveSelectedId ? findNodeById(elements, effectiveSelectedId) : null

    const updateSelection = useCallback((id: string | null) => {
      setSelectedElementId(id)
      setLiveSize(null)
    }, [])

    const handleLiveSizeChange = useCallback((id: string, w: number, h: number) => {
      if (id === selectedElementId) {
        setLiveSize({ w: Math.round(w), h: Math.round(h) })
      }
    }, [selectedElementId])

    const handleDimensionsChange = useCallback(
      (id: string, size: Partial<{ widthPx: number; heightPx: number }>) => {
        onElementsChange((prev) => updateDimensionsById(prev, id, size))
      },
      [onElementsChange],
    )

    const handleDuplicateSibling = useCallback(
      (sourceId: string) => {
        let newId: string | null = null
        onElementsChange((prev) => {
          const source = findNodeById(prev, sourceId)
          if (!source) return prev
          const duplicate = cloneBlockChildDeep(source, nextId)
          const result = insertSiblingAfter(prev, sourceId, duplicate)
          if (!result.ok) return prev
          newId = duplicate.id
          return result.elements
        })
        if (newId) {
          setSelectedElementId(newId)
          setLiveSize(null)
        }
      },
      [onElementsChange],
    )

    useEffect(() => {
      if (!effectiveSelectedId || childModalOpen) return

      const isEditableTarget = (target: EventTarget | null) => {
        const el = target instanceof HTMLElement ? target : null
        if (!el) return false
        const tag = el.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return true
        if (el.isContentEditable) return true
        if (el.closest('[role="dialog"]')) return true
        return false
      }

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== 'Delete' && e.key !== 'Backspace') return
        if (isEditableTarget(e.target)) return
        e.preventDefault()
        const id = effectiveSelectedId
        onElementsChange((prev) => removeChildById(prev, id))
        updateSelection(null)
      }

      window.addEventListener('keydown', onKeyDown)
      return () => window.removeEventListener('keydown', onKeyDown)
    }, [effectiveSelectedId, childModalOpen, onElementsChange, updateSelection])

    const applyLeftFromClientX = useCallback((clientX: number) => {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const leftPx = clientX - rect.left
      const pct = (leftPx / rect.width) * 100
      setLeftPercent(Math.min(LEFT_MAX_PCT, Math.max(LEFT_MIN_PCT, pct)))
    }, [])

    const applyRightFromClientX = useCallback((clientX: number) => {
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const rightPx = rect.right - clientX
      const pct = (rightPx / rect.width) * 100
      setRightPercent(Math.min(RIGHT_MAX_PCT, Math.max(RIGHT_MIN_PCT, pct)))
    }, [])

    useEffect(() => {
      if (!dragging) return
      const onMove = (e: PointerEvent) => {
        if (dragging === 'left') applyLeftFromClientX(e.clientX)
        else applyRightFromClientX(e.clientX)
      }
      const onUp = () => setDragging(null)
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onUp)
      document.body.style.userSelect = 'none'
      document.body.style.cursor = 'col-resize'
      return () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onUp)
        document.body.style.userSelect = ''
        document.body.style.cursor = ''
      }
    }, [dragging, applyLeftFromClientX, applyRightFromClientX])

    const onLeftDividerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      setDragging('left')
      applyLeftFromClientX(e.clientX)
    }

    const onRightDividerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      setDragging('right')
      applyRightFromClientX(e.clientX)
    }

    const openAddModal = useCallback((parentId: string | null) => {
      setAddToParentId(parentId)
      setChildModalOpen(true)
    }, [])

    useImperativeHandle(ref, () => ({ openAddElementModal: () => openAddModal(null) }), [openAddModal])

    const handleChildKindSelect = useCallback(
      (childKind: ChildElementKind) => {
        const node = createBlockChild(childKind, nextId())
        onElementsChange((prev) => appendChildToParent(prev, addToParentId, node))
      },
      [addToParentId, onElementsChange],
    )

    return (
      <div ref={containerRef} className={styles.root}>
        <aside
          className={styles.sideLeft}
          aria-label="Резервная область"
          style={{ flex: `0 0 ${leftPercent}%`, maxWidth: `${LEFT_MAX_PCT}%` }}
        >
          <div className={styles.sideHeader}>
            <h2 className={styles.sideTitle}>Настройки элемента</h2>
          </div>
          <div className={styles.sidePlaceholder}>
            {!effectiveSelectedId ? (
              <p className={styles.sideEmpty}>Выберите элемент в предпросмотре</p>
            ) : (
              <div className={styles.sideDims}>
                <p className={styles.sideDimsLabel}>Текущий размер</p>
                <div className={styles.sideDimsRow}>
                  <span className={styles.sideDimsKey}>Ширина</span>
                  <span className={styles.sideDimsVal}>{liveSize != null ? `${liveSize.w} px` : '—'}</span>
                </div>
                <div className={styles.sideDimsRow}>
                  <span className={styles.sideDimsKey}>Высота</span>
                  <span className={styles.sideDimsVal}>{liveSize != null ? `${liveSize.h} px` : '—'}</span>
                </div>
                {selectedNode?.type === 'container' && effectiveSelectedId && (
                  <ContainerBackgroundHexField
                    hex={resolveContainerBackgroundHex(selectedNode.backgroundHex)}
                    onCommitHex={(next) =>
                      onElementsChange((prev) =>
                        updateContainerById(prev, effectiveSelectedId, { backgroundHex: next }),
                      )
                    }
                  />
                )}
                <p className={styles.sideDimsHint}>
                  Тяните маркеры на границах выбранного элемента, чтобы изменить размер. Ctrl+клик (⌘+клик) по
                  элементу в предпросмотре — дубликат рядом, если в текущем ряду хватает ширины. Delete или
                  Backspace — удалить выбранный элемент (когда фокус не в поле ввода).
                </p>
              </div>
            )}
          </div>
        </aside>

        <div
          className={styles.divider}
          role="separator"
          aria-orientation="vertical"
          aria-label="Перетащите, чтобы изменить ширину левой области"
          tabIndex={0}
          onPointerDown={onLeftDividerPointerDown}
        />

        <section className={styles.preview} aria-label="Предпросмотр блока">
          <div className={styles.previewInner}>
            <BlockLivePreview
              kind={kind}
              elements={elements}
              selectedId={effectiveSelectedId}
              onSelectElement={(id) => updateSelection(id)}
              onClearSelection={() => updateSelection(null)}
              onDimensionsChange={handleDimensionsChange}
              onLiveSizeChange={handleLiveSizeChange}
              onDuplicateSibling={handleDuplicateSibling}
            />
          </div>
        </section>

        <div
          className={styles.divider}
          role="separator"
          aria-orientation="vertical"
          aria-label="Перетащите, чтобы изменить ширину панели редактирования"
          tabIndex={0}
          onPointerDown={onRightDividerPointerDown}
        />

        <aside
          className={styles.editor}
          aria-label="Редактирование блока"
          style={{ flex: `0 0 ${rightPercent}%`, maxWidth: '50%' }}
        >
          <div className={styles.editorTop}>
            <h2 className={styles.editorTitle} title={EDITOR_PREVIEW_HINT}>
              Редактирование
            </h2>
          </div>
          <div className={styles.editorScroll}>
            <BlockElementsEditor
              elements={elements}
              onChange={onElementsChange}
              onOpenAddModal={openAddModal}
            />
          </div>
        </aside>

        <ChildElementModal
          open={childModalOpen}
          onClose={() => setChildModalOpen(false)}
          onSelect={handleChildKindSelect}
        />
      </div>
    )
  },
)

BlockEditorWorkspace.displayName = 'BlockEditorWorkspace'
