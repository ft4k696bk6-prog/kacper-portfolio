// Shared by the service page and the public B-AI composer. The URL can only
// choose a published example. No free text or customer data goes in the URL.
export const workerTasks = [
  {
    id: 'support', name: ['Wiadomości', 'Messages'], initial: [300, 8, 3],
    task: ['Odpowiadamy na pytania klientów na Instagramie i w poczcie.', 'We answer customer questions on Instagram and by email.'],
    outcome: ['Szkic odpowiedzi i lista spraw, które wymagają decyzji zespołu.', 'Draft replies and a list of cases that need a team decision.'],
  },
  {
    id: 'sales', name: ['Oferty', 'Quotes'], initial: [80, 30, 12],
    task: ['Przepisujemy zapytania do CRM i przygotowujemy wyceny.', 'We copy enquiries into our CRM and prepare quotes.'],
    outcome: ['Dane w CRM i oferta, którą handlowiec może sprawdzić przed wysyłką.', 'An updated CRM record and a quote for a sales rep to review.'],
  },
  {
    id: 'orders', name: ['Zamówienia', 'Orders'], initial: [600, 5, 2],
    task: ['Sprawdzamy statusy przesyłek i odpowiadamy klientom sklepu.', 'We check shipping updates and reply to online shoppers.'],
    outcome: ['Lista przesyłek bez potwierdzenia nadania i zadania dla obsługi.', 'A list of unconfirmed dispatches and tasks for the support team.'],
  },
  {
    id: 'booking', name: ['Wizyty', 'Bookings'], initial: [240, 6, 2],
    task: ['Potwierdzamy wizyty i uzgadniamy zmiany terminów.', 'We confirm appointments and arrange booking changes.'],
    outcome: ['Lista wizyt do potwierdzenia i terminy do uzgodnienia z recepcją.', 'Appointments awaiting confirmation and booking conflicts for reception.'],
  },
] as const

export type WorkerTask = typeof workerTasks[number]
export type Workload = readonly [volume: number, current: number, goal: number]
export const volumeLimit = 50000
export const minutesLimit = 180
const transferKey = 'bernecki:bai:estimate:1'

export function validWorkload(data: unknown): data is Workload {
  return Array.isArray(data) && data.length === 3 && data.every(Number.isSafeInteger) &&
    data[0] >= 1 && data[0] <= volumeLimit && data[1] >= 1 && data[1] <= minutesLimit &&
    data[2] >= 0 && data[2] <= data[1]
}

export function effort([volume, current, goal]: Workload) {
  return { before: volume * current, after: volume * goal, difference: volume * (current - goal) }
}

// One navigation, same tab, only after an explicit click. A fresh tab or
// unavailable storage still opens an editable question about the selected task.
export function passEstimate(task: WorkerTask, data: Workload) {
  try {
    sessionStorage.setItem(transferKey, JSON.stringify({ task: task.id, data, expires: Date.now() + 60000 }))
  } catch { /* Optional data transfer. */ }
}

export function workerDraft(hash: string, en: boolean): string {
  const task = workerTasks.find(t => hash === '#ask-' + t.id)
  if (!task) return ''
  let workload = ''
  try {
    const raw = sessionStorage.getItem(transferKey)
    sessionStorage.removeItem(transferKey)
    const saved = raw && JSON.parse(raw)
    if (saved?.task === task.id && saved.expires > Date.now() && validWorkload(saved.data)) {
      const [count, from, to] = saved.data
      workload = en
        ? ' We handle ' + count + ' cases a month. Our goal is to go from ' + from + ' to ' + to + ' minutes per case.'
        : ' Miesięczna liczba spraw to ' + count + '. Chcemy skrócić czas obsługi z ' + from + ' do ' + to + ' min na sprawę.'
    }
  } catch { /* Use the published example alone. */ }
  return task.task[en ? 1 : 0] + workload + (en
    ? ' What could B-AI take on, what should my team approve and how can we measure the results?'
    : ' Co może przejąć B-AI, co powinien zatwierdzać mój zespół i jak ocenić efekt wdrożenia?')
}
