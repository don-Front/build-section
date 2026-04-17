import { useCallback, useMemo, useRef, useState } from 'react'
import type { BlockChild } from '../../types/blockChild'
import type { BlockKind } from '../../types/blockKind'
import {
  BlockEditorWorkspace,
  EDITOR_PREVIEW_HINT,
  type BlockEditorWorkspaceHandle,
} from '../BlockEditorWorkspace/BlockEditorWorkspace'
import { BlockTypeModal } from '../BlockTypeModal/BlockTypeModal'
import { PrimaryButton } from '../../UI/PrimaryButton/PrimaryButton'
import { downloadExportedResult } from '../../utils/exportBlockResult'
import styles from './HomeContent.module.scss'

type PlacedBlock = {
  id: string
  kind: BlockKind
  elements: BlockChild[]
}

type ElementsUpdater = BlockChild[] | ((prev: BlockChild[]) => BlockChild[])

function nextId() {
  return globalThis.crypto?.randomUUID?.() ?? String(Date.now())
}

export function HomeContent() {
  const [modalOpen, setModalOpen] = useState(false)
  const [blocks, setBlocks] = useState<PlacedBlock[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const workspaceRef = useRef<BlockEditorWorkspaceHandle>(null)

  const editingBlock = useMemo(
    () => (editingId ? blocks.find((b) => b.id === editingId) ?? null : null),
    [blocks, editingId],
  )

  const handleSelect = useCallback((kind: BlockKind) => {
    const id = nextId()
    setBlocks((prev) => [...prev, { id, kind, elements: [] }])
    setEditingId(id)
  }, [])

  const onBlockElementsChange = useCallback(
    (updater: ElementsUpdater) => {
      setBlocks((prev) =>
        prev.map((b) => {
          if (b.id !== editingId) return b
          const elements = typeof updater === 'function' ? updater(b.elements) : updater
          return { ...b, elements }
        }),
      )
    },
    [editingId],
  )

  const isEditor = editingBlock !== null

  return (
    <div className={isEditor ? `${styles.page} ${styles.pageEditor}` : styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brand}>
            <span className={styles.brandMark} aria-hidden />
            <div>
              <p className={styles.brandName}>build-section</p>
              <p className={styles.brandTag}>сборка секций для встраивания</p>
            </div>
          </div>
          {isEditor && (
            <div className={styles.headerActions}>
              <PrimaryButton
                size="compact"
                title={EDITOR_PREVIEW_HINT}
                onClick={() => setModalOpen(true)}
              >
                Создать блок
              </PrimaryButton>
              <PrimaryButton
                size="compact"
                title={EDITOR_PREVIEW_HINT}
                onClick={() => workspaceRef.current?.openAddElementModal()}
              >
                Добавить элемент
              </PrimaryButton>
              <PrimaryButton
                size="compact"
                title="Скачать result.tsx и result.module.scss для вставки в другой проект"
                onClick={() => {
                  if (!editingBlock) return
                  downloadExportedResult(editingBlock.kind, editingBlock.elements)
                }}
              >
                Экспорт
              </PrimaryButton>
            </div>
          )}
        </div>
      </header>

      <main className={isEditor ? styles.mainEditor : styles.main}>
        {isEditor && editingBlock ? (
          <BlockEditorWorkspace
            ref={workspaceRef}
            kind={editingBlock.kind}
            elements={editingBlock.elements}
            onElementsChange={onBlockElementsChange}
          />
        ) : (
          <>
            <section className={styles.hero} aria-labelledby="hero-title">
              <h1 id="hero-title" className={styles.title}>
                Соберите страницу из блоков
              </h1>
              <p className={styles.lead}>
                Добавляйте шапку, секции и подвал — затем экспортируйте разметку в свои приложения.
              </p>
              <PrimaryButton onClick={() => setModalOpen(true)}>Создать блок</PrimaryButton>
            </section>

            <section className={styles.canvas} aria-label="Макет страницы">
              <p className={styles.empty}>Пока нет блоков — нажмите «Создать блок», чтобы начать.</p>
            </section>
          </>
        )}
      </main>

      <BlockTypeModal open={modalOpen} onClose={() => setModalOpen(false)} onSelect={handleSelect} />
    </div>
  )
}
