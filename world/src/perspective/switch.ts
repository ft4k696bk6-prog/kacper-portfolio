import { flushSync } from 'react-dom'
import type { View } from './navigation'

let active: ViewTransition | undefined
export function interruptSwitch() {
  active?.skipTransition()
}

// Only snapshot the two different stories. The shared portrait, shelf and
// carousel keep their real nodes and remain live throughout a normal decode.
export function switchView(before: View | undefined, after: View, commit: () => void) {
  const change = before && before.page.engineering !== after.page.engineering
  if (!change || before.panel || after.panel || before.page.content || after.page.content ||
      before.page.caseId || after.page.caseId || !document.startViewTransition ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      (document.getElementById('projects')?.getBoundingClientRect().bottom ?? Infinity) >
        (document.querySelector('.site-nav')?.getBoundingClientRect().height ?? 0) + 38) {
    commit()
    return
  }
  const html = document.documentElement
  html.dataset.switching = ''
  const transition = document.startViewTransition(() => flushSync(commit))
  active = transition
  const clear = () => {
    if (active !== transition) return
    active = undefined
    delete html.dataset.switching
  }
  transition.finished.then(clear, clear)
}
