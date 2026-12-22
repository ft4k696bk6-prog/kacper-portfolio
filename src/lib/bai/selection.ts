import type { Example } from './factory'

export const modules = ['cases', 'mailroom', 'packing', 'bill', 'campaign', 'stock', 'quality', 'quote', 'hiring', 'payments'] as const satisfies readonly Example[]
export function isModule(input: string | null): input is Example {
  return modules.some(id => id === input)
}

export type Selection = { ids: Example[]; detail?: boolean }
export type View = Example | 'map'

// Only the selected public examples belong in a link. No messages, tool
// credentials, files, positions, custom widget names or personal data.
export function readSelection(query: string, key: View): Selection {
  const params = new URLSearchParams(query)
  const raw = params.get('modules') ?? ''
  const ids = [...new Set(raw.slice(0, 160).split(',').filter(isModule))]
  if (key !== 'map' && !ids.includes(key)) ids.push(key)
  return { ids, detail: ids.length > 1 && params.get('mode') === 'detail' }
}

export function selectionParams(key: View, selection: Selection, tech = false, locale = false) {
  const params = new URLSearchParams()
  if (key !== 'map' || tech || selection.ids.length) {
    params.set(locale || key === 'map' ? 'workflow' : 'example', key)
  }
  if (selection.ids.length > 1 || (key === 'map' && selection.ids.length)) {
    params.set('modules', selection.ids.join(','))
    if (selection.detail && key !== 'map') params.set('mode', 'detail')
  }
  if (tech) params.set('view', 'engineering')
  return params
}

export function include(selection: Selection, id: Example, detail = false): Selection {
  const ids = selection.ids.includes(id) ? selection.ids : [...selection.ids, id]
  return { ids, detail: ids.length > 1 && detail }
}

export function removeFrom(selection: Selection, id: Example, current: Example) {
  const ids = selection.ids.filter(key => key !== id)
  const key = ids.includes(current) ? current : ids.at(-1) ?? 'map'
  return { key, selection: { ids, detail: ids.length > 1 && id !== current && selection.detail } } as const
}
