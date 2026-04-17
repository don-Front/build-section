import { useCallback, useState } from 'react'
import type { BlockKind } from '../../types/blockKind'
import { BlockTypeModal } from '../BlockTypeModal/BlockTypeModal'
import { PrimaryButton } from '../../UI/PrimaryButton/PrimaryButton'
import styles from './HomeContent.module.scss'

type PlacedBlock = {
  id: string
  kind: BlockKind
}

const KIND_LABEL: Record<BlockKind, string> = {
  header: 'Шапка',
  section: 'Секция',
  footer: 'Подвал',
}

function nextId() {
  return globalThis.crypto?.randomUUID?.() ?? String(Date.now())
}

export function HomeContent() {
  const [modalOpen, setModalOpen] = useState(false)
  const [blocks, setBlocks] = useState<PlacedBlock[]>([])

  const handleSelect = useCallback((kind: BlockKind) => {
    setBlocks((prev) => [...prev, { id: nextId(), kind }])
  }, [])

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden />
          <div>
            <p className={styles.brandName}>build-section</p>
            <p className={styles.brandTag}>сборка секций для встраивания</p>
          </div>
        </div>
      </header>

      <main className={styles.main}>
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
          {blocks.length === 0 ? (
            <p className={styles.empty}>Пока нет блоков — нажмите «Создать блок», чтобы начать.</p>
          ) : (
            <ul className={styles.list}>
              {blocks.map((b) => (
                <li key={b.id} className={styles.row} data-kind={b.kind}>
                  <span className={styles.rowBadge} />
                  <span className={styles.rowLabel}>{KIND_LABEL[b.kind]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <BlockTypeModal open={modalOpen} onClose={() => setModalOpen(false)} onSelect={handleSelect} />
    </div>
  )
}
