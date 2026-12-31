export interface EditHistory<Document> {
  past: readonly Document[]
  present: Document
  future: readonly Document[]
}

const MAXIMUM_UNDO_STEPS = 100

export const startHistory = <Document>(present: Document): EditHistory<Document> => ({
  past: [],
  present,
  future: [],
})

export function recordEdit<Document>(
  history: EditHistory<Document>,
  next: Document,
): EditHistory<Document> {
  if (next === history.present) return history
  return {
    past: [...history.past, history.present].slice(-MAXIMUM_UNDO_STEPS),
    present: next,
    future: [],
  }
}

export const amendLatestEdit = <Document>(
  history: EditHistory<Document>,
  next: Document,
): EditHistory<Document> => ({ ...history, present: next, future: [] })

export function undoEdit<Document>(history: EditHistory<Document>): EditHistory<Document> {
  const previous = history.past.at(-1)
  if (previous === undefined) return history
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
  }
}

export function redoEdit<Document>(history: EditHistory<Document>): EditHistory<Document> {
  const [next, ...future] = history.future
  if (next === undefined) return history
  return { past: [...history.past, history.present], present: next, future }
}
