import { useEffect, useState } from 'react'
import styles from './ContainerBackgroundHexField.module.scss'

type ContainerBackgroundHexFieldProps = {
  hex: string
  onCommitHex: (next: string) => void
}

export function ContainerBackgroundHexField({ hex, onCommitHex }: ContainerBackgroundHexFieldProps) {
  const [draft, setDraft] = useState(hex)
  useEffect(() => setDraft(hex), [hex])

  return (
    <div className={styles.root}>
      <span className={styles.label}>Цвет фона (HEX)</span>
      <div className={styles.colorRow}>
        <input
          type="color"
          className={styles.colorPicker}
          value={hex}
          onChange={(e) => onCommitHex(e.target.value)}
          aria-label="Выбор цвета фона контейнера"
        />
        <input
          className={`${styles.input} ${styles.hexInput}`}
          type="text"
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          value={draft}
          onChange={(e) => {
            const v = e.target.value
            setDraft(v)
            if (/^#[0-9A-Fa-f]{6}$/.test(v)) onCommitHex(v)
          }}
          onBlur={() => {
            if (/^#[0-9A-Fa-f]{6}$/.test(draft)) onCommitHex(draft)
            else setDraft(hex)
          }}
        />
      </div>
    </div>
  )
}
