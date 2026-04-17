import type { BlockChild } from '../../types/blockChild'
import { removeChildById, updateImageById, updateTextById } from '../../types/blockChild'
import styles from './BlockElementsEditor.module.scss'

type BlockElementsEditorProps = {
  elements: BlockChild[]
  onChange: (next: BlockChild[]) => void
  onOpenAddModal: (parentId: string | null) => void
}

type NodeRowProps = {
  node: BlockChild
  depth: number
  rootElements: BlockChild[]
  onChange: (next: BlockChild[]) => void
  onOpenAddModal: (parentId: string | null) => void
}

function NodeRow({ node, depth, rootElements, onChange, onOpenAddModal }: NodeRowProps) {
  const remove = () => onChange(removeChildById(rootElements, node.id))

  if (node.type === 'text') {
    return (
      <div className={styles.row} style={{ ['--depth' as string]: String(depth) }}>
        <div className={styles.rowHead}>
          <span className={styles.badge}>Текст</span>
          <button type="button" className={styles.danger} onClick={remove}>
            Удалить
          </button>
        </div>
        <textarea
          className={styles.textarea}
          value={node.text}
          rows={3}
          onChange={(e) => onChange(updateTextById(rootElements, node.id, e.target.value))}
        />
      </div>
    )
  }

  if (node.type === 'image') {
    return (
      <div className={styles.row} style={{ ['--depth' as string]: String(depth) }}>
        <div className={styles.rowHead}>
          <span className={styles.badge}>Картинка</span>
          <button type="button" className={styles.danger} onClick={remove}>
            Удалить
          </button>
        </div>
        <label className={styles.field}>
          <span className={styles.fieldLabel}>URL</span>
          <input
            className={styles.input}
            type="text"
            value={node.src}
            placeholder="https://…"
            onChange={(e) => onChange(updateImageById(rootElements, node.id, { src: e.target.value }))}
          />
        </label>
        <label className={styles.field}>
          <span className={styles.fieldLabel}>Alt</span>
          <input
            className={styles.input}
            type="text"
            value={node.alt}
            onChange={(e) => onChange(updateImageById(rootElements, node.id, { alt: e.target.value }))}
          />
        </label>
      </div>
    )
  }

  return (
    <div className={styles.row} style={{ ['--depth' as string]: String(depth) }}>
      <div className={styles.rowHead}>
        <span className={styles.badge}>Контейнер</span>
        <div className={styles.rowActions}>
          <button type="button" className={styles.ghost} onClick={() => onOpenAddModal(node.id)}>
            Добавить внутрь
          </button>
          <button type="button" className={styles.danger} onClick={remove}>
            Удалить
          </button>
        </div>
      </div>
      <div className={styles.nested}>
        {node.children.map((ch) => (
          <NodeRow
            key={ch.id}
            node={ch}
            depth={depth + 1}
            rootElements={rootElements}
            onChange={onChange}
            onOpenAddModal={onOpenAddModal}
          />
        ))}
      </div>
    </div>
  )
}

export function BlockElementsEditor({ elements, onChange, onOpenAddModal }: BlockElementsEditorProps) {
  return (
    <div className={styles.root}>
      {elements.length === 0 ? (
        <p className={styles.empty}>Пока нет элементов — нажмите «Добавить элемент».</p>
      ) : (
        elements.map((node) => (
          <NodeRow
            key={node.id}
            node={node}
            depth={0}
            rootElements={elements}
            onChange={onChange}
            onOpenAddModal={onOpenAddModal}
          />
        ))
      )}
    </div>
  )
}
