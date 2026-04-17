import type { ChildElementKind } from '../../types/blockChild'
import styles from './ChildElementCard.module.scss'

const LABELS: Record<ChildElementKind, string> = {
  text: 'Текст',
  container: 'Контейнер',
  image: 'Картинка',
}

type ChildElementCardProps = {
  kind: ChildElementKind
  onSelect: (kind: ChildElementKind) => void
}

export function ChildElementCard({ kind, onSelect }: ChildElementCardProps) {
  return (
    <button type="button" className={styles.root} onClick={() => onSelect(kind)}>
      <div className={styles.preview} aria-hidden>
        {kind === 'text' && (
          <>
            <span className={styles.textLineWide} />
            <span className={styles.textLineMid} />
            <span className={styles.textLineShort} />
          </>
        )}
        {kind === 'container' && (
          <div className={styles.containerFrame}>
            <span className={styles.containerChip} />
            <span className={styles.containerChip} />
          </div>
        )}
        {kind === 'image' && (
          <div className={styles.imageFrame}>
            <span className={styles.imageSun} />
            <span className={styles.imageHill} />
          </div>
        )}
      </div>
      <span className={styles.label}>{LABELS[kind]}</span>
    </button>
  )
}
