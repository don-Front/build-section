import type { BlockKind } from '../../types/blockKind'
import type { BlockChild } from '../../types/blockChild'
import { BlockChildPreview } from '../BlockChildPreview/BlockChildPreview'
import styles from './BlockLivePreview.module.scss'

const KIND_TITLE: Record<BlockKind, string> = {
  header: 'Шапка',
  section: 'Секция',
  footer: 'Подвал',
}

type BlockLivePreviewProps = {
  kind: BlockKind
  elements: BlockChild[]
  selectedId: string | null
  onSelectElement: (id: string) => void
  onClearSelection: () => void
  onDimensionsChange: (id: string, size: Partial<{ widthPx: number; heightPx: number }>) => void
  onLiveSizeChange: (id: string, width: number, height: number) => void
  onDuplicateSibling?: (sourceId: string) => void
}

export function BlockLivePreview({
  kind,
  elements,
  selectedId,
  onSelectElement,
  onClearSelection,
  onDimensionsChange,
  onLiveSizeChange,
  onDuplicateSibling,
}: BlockLivePreviewProps) {
  const hasContent = elements.length > 0

  return (
    <div className={styles.root} data-kind={kind}>
      <div className={styles.chrome} aria-hidden />
      <div className={styles.frame}>
        {kind === 'header' && <div className={styles.kicker} aria-hidden />}
        <div
          className={styles.contentRoot}
          data-preview-scroll=""
          onClick={(e) => {
            if (e.target === e.currentTarget) onClearSelection()
          }}
        >
          {hasContent ? (
            <div
              className={styles.previewNodes}
              data-preview-nodes=""
              onClick={(e) => {
                if (e.target === e.currentTarget) onClearSelection()
              }}
            >
              {elements.map((node) => (
                <BlockChildPreview
                  key={node.id}
                  node={node}
                  selectedId={selectedId}
                  onSelect={onSelectElement}
                  onDimensionsChange={onDimensionsChange}
                  onLiveSizeChange={onLiveSizeChange}
                  onDuplicateSibling={onDuplicateSibling}
                />
              ))}
            </div>
          ) : (
            <p className={styles.emptyLabel}>Пустой блок · {KIND_TITLE[kind]}</p>
          )}
        </div>
        {kind === 'footer' && <div className={styles.footerStripe} aria-hidden />}
      </div>
    </div>
  )
}
