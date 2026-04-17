import styles from './PrimaryButton.module.scss'

type PrimaryButtonProps = {
  children: string
  onClick: () => void
  size?: 'default' | 'compact'
  title?: string
}

export function PrimaryButton({ children, onClick, size = 'default', title }: PrimaryButtonProps) {
  return (
    <button
      type="button"
      className={size === 'compact' ? `${styles.root} ${styles.compact}` : styles.root}
      onClick={onClick}
      title={title}
    >
      {children}
    </button>
  )
}
