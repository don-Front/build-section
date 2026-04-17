export type ChildElementKind = 'text' | 'container' | 'image'

export const DEFAULT_CONTAINER_BACKGROUND_HEX = '#808080'

export function resolveContainerBackgroundHex(hex: string | undefined): string {
  return hex && /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : DEFAULT_CONTAINER_BACKGROUND_HEX
}

export type BlockChild =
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

export function createBlockChild(kind: ChildElementKind, id: string): BlockChild {
  switch (kind) {
    case 'text':
      return { id, type: 'text', text: 'Новый текст' }
    case 'container':
      return {
        id,
        type: 'container',
        children: [],
        backgroundHex: DEFAULT_CONTAINER_BACKGROUND_HEX,
      }
    case 'image':
      return { id, type: 'image', src: '', alt: '' }
  }
}

export function appendChildToParent(
  elements: BlockChild[],
  parentId: string | null,
  node: BlockChild,
): BlockChild[] {
  if (parentId === null) return [...elements, node]
  return elements.map((el) => {
    if (el.type === 'container') {
      if (el.id === parentId) {
        return { ...el, children: [...el.children, node] }
      }
      return { ...el, children: appendChildToParent(el.children, parentId, node) }
    }
    return el
  })
}

export function findNodeById(elements: BlockChild[], id: string): BlockChild | null {
  for (const el of elements) {
    if (el.id === id) return el
    if (el.type === 'container') {
      const found = findNodeById(el.children, id)
      if (found) return found
    }
  }
  return null
}

export function updateDimensionsById(
  elements: BlockChild[],
  id: string,
  patch: Partial<{ widthPx: number; heightPx: number }>,
): BlockChild[] {
  return elements.map((el) => {
    if (el.id === id) {
      return { ...el, ...patch }
    }
    if (el.type === 'container') {
      return { ...el, children: updateDimensionsById(el.children, id, patch) }
    }
    return el
  })
}

export function removeChildById(elements: BlockChild[], id: string): BlockChild[] {
  return elements
    .filter((el) => el.id !== id)
    .map((el) =>
      el.type === 'container' ? { ...el, children: removeChildById(el.children, id) } : el,
    )
}

export function updateTextById(elements: BlockChild[], id: string, text: string): BlockChild[] {
  return elements.map((el) => {
    if (el.id === id && el.type === 'text') return { ...el, text }
    if (el.type === 'container') return { ...el, children: updateTextById(el.children, id, text) }
    return el
  })
}

export function updateImageById(
  elements: BlockChild[],
  id: string,
  patch: { src?: string; alt?: string },
): BlockChild[] {
  return elements.map((el) => {
    if (el.id === id && el.type === 'image') return { ...el, ...patch }
    if (el.type === 'container') return { ...el, children: updateImageById(el.children, id, patch) }
    return el
  })
}

export function updateContainerById(
  elements: BlockChild[],
  id: string,
  patch: { backgroundHex?: string },
): BlockChild[] {
  return elements.map((el) => {
    if (el.id === id && el.type === 'container') return { ...el, ...patch }
    if (el.type === 'container') return { ...el, children: updateContainerById(el.children, id, patch) }
    return el
  })
}

export function cloneBlockChildDeep(node: BlockChild, newId: () => string): BlockChild {
  switch (node.type) {
    case 'text':
      return { ...node, id: newId() }
    case 'image':
      return { ...node, id: newId() }
    case 'container':
      return {
        ...node,
        id: newId(),
        children: node.children.map((ch) => cloneBlockChildDeep(ch, newId)),
      }
  }
}

export function insertSiblingAfter(
  elements: BlockChild[],
  targetId: string,
  newNode: BlockChild,
): { ok: true; elements: BlockChild[] } | { ok: false } {
  const idx = elements.findIndex((el) => el.id === targetId)
  if (idx !== -1) {
    const next = [...elements]
    next.splice(idx + 1, 0, newNode)
    return { ok: true, elements: next }
  }
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i]
    if (el.type === 'container') {
      const result = insertSiblingAfter(el.children, targetId, newNode)
      if (result.ok) {
        const next = [...elements]
        next[i] = { ...el, children: result.elements }
        return { ok: true, elements: next }
      }
    }
  }
  return { ok: false }
}
