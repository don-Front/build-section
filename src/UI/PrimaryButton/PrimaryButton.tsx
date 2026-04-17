import styles from './PrimaryButton.module.scss'

type PrimaryButtonProps = {
  children: string
  onClick: () => void
}

export function PrimaryButton({ children, onClick }: PrimaryButtonProps) {
  return (
    <button type="button" className={styles.root} onClick={onClick}>
      {children}
    </button>
  )
}
