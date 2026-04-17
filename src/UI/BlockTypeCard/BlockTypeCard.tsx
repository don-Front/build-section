import type { BlockKind } from '../../types/blockKind'
import styles from './BlockTypeCard.module.scss'

const LABELS: Record<BlockKind, string> = {
  header: 'Шапка',
  section: 'Секция',
  footer: 'Подвал',
}

type BlockTypeCardProps = {
  kind: BlockKind
  onSelect: (kind: BlockKind) => void
}

export function BlockTypeCard({ kind, onSelect }: BlockTypeCardProps) {
  return (
    <button type="button" className={styles.root} onClick={() => onSelect(kind)}>
      <div className={styles.preview} aria-hidden>
        {kind === 'header' && (
          <>
            <span className={styles.barTop} />
            <span className={styles.canvas} />
            <span className={styles.barGhost} />
          </>
        )}
        {kind === 'section' && (
          <>
            <span className={styles.barGhostThin} />
            <span className={styles.canvasTall} />
            <span className={styles.barGhostThin} />
          </>
        )}
        {kind === 'footer' && (
          <>
            <span className={styles.canvas} />
            <span className={styles.barBottom} />
          </>
        )}
      </div>
      <span className={styles.label}>{LABELS[kind]}</span>
    </button>
  )
}
