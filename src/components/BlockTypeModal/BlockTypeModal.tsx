import { useEffect, useId } from 'react'
import type { BlockKind } from '../../types/blockKind'
import { BlockTypeCard } from '../../UI/BlockTypeCard/BlockTypeCard'
import styles from './BlockTypeModal.module.scss'

type BlockTypeModalProps = {
  open: boolean
  onClose: () => void
  onSelect: (kind: BlockKind) => void
}

export function BlockTypeModal({ open, onClose, onSelect }: BlockTypeModalProps) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const handlePick = (kind: BlockKind) => {
    onSelect(kind)
    onClose()
  }

  if (!open) return null

  return (
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={titleId} className={styles.title}>
          Выберите тип блока
        </h2>
        <p className={styles.hint}>Ниже три типа блоков страницы — выберите нужный.</p>
        <div className={styles.grid}>
          <BlockTypeCard kind="header" onSelect={handlePick} />
          <BlockTypeCard kind="section" onSelect={handlePick} />
          <BlockTypeCard kind="footer" onSelect={handlePick} />
        </div>
      </div>
    </div>
  )
}
