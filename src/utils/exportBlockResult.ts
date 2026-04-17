import type { BlockChild } from '../types/blockChild'
import type { BlockKind } from '../types/blockKind'

const RESULT_SCSS = `/**
 * Сгенерировано build-section.
 * Положите рядом с result.tsx. Токены --text, --text-muted, --border-subtle опциональны
 * (есть запасные значения для просмотра без глобальной темы).
 */

.root {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.chrome {
  flex: 0 0 auto;
  height: 6px;
  border-radius: 6px 6px 0 0;
  background: linear-gradient(90deg, rgba(120, 100, 160, 0.35) 0%, rgba(90, 76, 120, 0.45) 100%);
  opacity: 0.9;
}

.frame {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 1rem;
  gap: 0.65rem;
  border-radius: 0 0 14px 14px;
  border: 1px solid var(--border-subtle, rgba(168, 148, 198, 0.14));
  border-top: none;
  background: rgba(18, 14, 28, 0.65);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.03);
  overflow: hidden;
}

.kicker {
  height: 10px;
  border-radius: 6px;
  background: rgba(100, 90, 130, 0.22);
}

.footerStripe {
  height: 12px;
  border-radius: 6px;
  background: rgba(100, 90, 130, 0.22);
}

.contentRoot {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  border: 1px dashed rgba(160, 140, 200, 0.28);
  background: rgba(24, 20, 34, 0.45);
  padding: 0.65rem;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.previewNodes {
  display: flex;
  flex-direction: column;
  flex-wrap: nowrap;
  align-items: stretch;
  gap: 0.5rem;
}

.emptyLabel {
  margin: auto;
  padding: 1rem 0.5rem;
  text-align: center;
  font-size: 0.88rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text-muted, #9a90b0);
}

.item {
  position: relative;
  box-sizing: border-box;
  min-width: 0;
  padding: 0.45rem 0.5rem;
  border-radius: 8px;
  border: 1px dashed rgba(150, 135, 185, 0.42);
  background: rgba(32, 28, 44, 0.25);
  overflow: visible;
}

.itemColumn {
  width: 100%;
  max-width: 100%;
  align-self: stretch;
  flex-shrink: 0;
}

.itemRow {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 100%;
  align-self: flex-start;
}

.item[data-type='image'] {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.item[data-type='container'] {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.text {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.45;
  color: var(--text, #ebe6f4);
  word-break: break-word;
  overflow-wrap: anywhere;
  min-height: 0;
}

.figure {
  margin: 0;
  max-width: 100%;
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.img {
  display: block;
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 8px;
  border: 1px solid rgba(140, 125, 170, 0.25);
}

.imgPlaceholder {
  display: grid;
  place-items: center;
  width: 100%;
  min-height: 72px;
  border-radius: 6px;
  border: 1px dashed rgba(140, 125, 170, 0.28);
  background: rgba(50, 44, 68, 0.35);
}

.imgPlaceholderLabel {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--text-muted, #9a90b0);
}

.container {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: flex-start;
  align-content: flex-start;
  justify-content: flex-start;
  gap: 0.45rem;
  padding: 0.35rem 0.25rem 0.25rem;
  border-radius: 6px;
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  width: 100%;
  overflow: hidden;
}

.containerEmpty {
  margin: 0;
  flex: 1 1 100%;
  width: 100%;
  font-size: 0.78rem;
  color: var(--text-muted, #9a90b0);
  text-align: center;
}
`

function buildResultTsx(kind: BlockKind, elements: BlockChild[]): string {
  const elementsJson = JSON.stringify(elements, null, 2)

  return `/**
 * Сгенерировано build-section.
 * Положите рядом result.module.scss, затем: import { Result } from './result'; → <Result />
 */
import type { CSSProperties } from 'react'
import styles from './result.module.scss'

type BlockKind = 'header' | 'section' | 'footer'

type BlockChild =
  | { id: string; type: 'text'; text: string; widthPx?: number; heightPx?: number }
  | {
      id: string
      type: 'container'
      children: BlockChild[]
      widthPx?: number
      heightPx?: number
      backgroundHex?: string
    }
  | { id: string; type: 'image'; src: string; alt: string; widthPx?: number; heightPx?: number }

const BLOCK_KIND: BlockKind = ${JSON.stringify(kind)}

const ELEMENTS: BlockChild[] = ${elementsJson}

const KIND_TITLE: Record<BlockKind, string> = {
  header: 'Шапка',
  section: 'Секция',
  footer: 'Подвал',
}

function resolveContainerBg(hex: string | undefined): string {
  return hex && /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : '#808080'
}

function BlockNode({ node, layout }: { node: BlockChild; layout: 'column' | 'row' }) {
  const itemClassName =
    layout === 'row' ? \`\${styles.item} \${styles.itemRow}\` : \`\${styles.item} \${styles.itemColumn}\`

  const boxStyle: CSSProperties | undefined =
    node.widthPx == null && node.heightPx == null
      ? undefined
      : {
          width: node.widthPx != null ? \`\${node.widthPx}px\` : undefined,
          height: node.heightPx != null ? \`\${node.heightPx}px\` : undefined,
        }

  if (node.type === 'text') {
    return (
      <div className={itemClassName} style={boxStyle} data-type="text" role="presentation">
        <p className={styles.text}>{node.text}</p>
      </div>
    )
  }

  if (node.type === 'image') {
    const hasSrc = node.src.trim().length > 0
    return (
      <div className={itemClassName} style={boxStyle} data-type="image" role="presentation">
        <figure className={styles.figure}>
          {hasSrc ? (
            <img
              className={styles.img}
              src={node.src}
              alt={node.alt || ''}
              loading="lazy"
              draggable={false}
            />
          ) : (
            <div className={styles.imgPlaceholder} role="img" aria-label="Нет адреса картинки">
              <span className={styles.imgPlaceholderLabel}>IMG</span>
            </div>
          )}
        </figure>
      </div>
    )
  }

  const containerBg = resolveContainerBg(node.backgroundHex)

  return (
    <div
      className={itemClassName}
      style={{ ...boxStyle, backgroundColor: containerBg }}
      data-type="container"
      role="presentation"
    >
      <div className={styles.container}>
        {node.children.length === 0 ? (
          <p className={styles.containerEmpty}>Пустой контейнер</p>
        ) : (
          node.children.map((ch) => <BlockNode key={ch.id} node={ch} layout="row" />)
        )}
      </div>
    </div>
  )
}

export function Result() {
  const hasContent = ELEMENTS.length > 0

  return (
    <div className={styles.root} data-kind={BLOCK_KIND}>
      <div className={styles.chrome} aria-hidden />
      <div className={styles.frame}>
        {BLOCK_KIND === 'header' && <div className={styles.kicker} aria-hidden />}
        <div className={styles.contentRoot}>
          {hasContent ? (
            <div className={styles.previewNodes}>
              {ELEMENTS.map((node) => (
                <BlockNode key={node.id} node={node} layout="column" />
              ))}
            </div>
          ) : (
            <p className={styles.emptyLabel}>
              Пустой блок · {KIND_TITLE[BLOCK_KIND]}
            </p>
          )}
        </div>
        {BLOCK_KIND === 'footer' && <div className={styles.footerStripe} aria-hidden />}
      </div>
    </div>
  )
}
`
}

export function buildExportedResultFiles(kind: BlockKind, elements: BlockChild[]) {
  return {
    tsx: buildResultTsx(kind, elements),
    scss: RESULT_SCSS,
  }
}

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function downloadExportedResult(kind: BlockKind, elements: BlockChild[]) {
  const { tsx, scss } = buildExportedResultFiles(kind, elements)
  downloadTextFile('result.tsx', tsx, 'text/plain;charset=utf-8')
  window.setTimeout(() => {
    downloadTextFile('result.module.scss', scss, 'text/plain;charset=utf-8')
  }, 120)
}
