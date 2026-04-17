import { useEffect, useId } from 'react'
import type { ChildElementKind } from '../../types/blockChild'
import { ChildElementCard } from '../../UI/ChildElementCard/ChildElementCard'
import styles from './ChildElementModal.module.scss'

type ChildElementModalProps = {
  open: boolean
  onClose: () => void
  onSelect: (kind: ChildElementKind) => void
}

export function ChildElementModal({ open, onClose, onSelect }: ChildElementModalProps) {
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

  const handlePick = (kind: ChildElementKind) => {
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
          Выберите тип элемента
        </h2>
        <p className={styles.hint}>Ниже три типа элемента — выберите нужный.</p>
        <div className={styles.grid}>
          <ChildElementCard kind="text" onSelect={handlePick} />
          <ChildElementCard kind="container" onSelect={handlePick} />
          <ChildElementCard kind="image" onSelect={handlePick} />
        </div>
      </div>
    </div>
  )
}
