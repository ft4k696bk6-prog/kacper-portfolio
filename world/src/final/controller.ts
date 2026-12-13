import { issue, labels, modules, upstream, owners, stats, type Game, type District } from './engine'
export const steps = [
  'Połącz systemy~Connect the systems',
  'Obsłuż zdarzenia~Business in motion',
  'Awaria systemu~The system collapse',
  'Przywróć obieg~Rebuild & recover',
  'Decyzje człowieka~Human control',
  'Synchronizacja~Synchronization',
]
export const number = (num: number) => String(num).padStart(2, '0')
type Task = { title: string; description: string; button: string; highlight: District | null }
export function guide(g: Game) {
  const phase = ['connect', 'run', 'collapse', 'repair', 'control', 'done'].indexOf(g.phase)
  const prev = g.logs.at(-1),
    trouble = issue(g),
    j = g.jobs[5],
    pending = g.jobs.filter((a) => a.status === 'review'),
    ready = modules.filter((a) => g.wires[a] === upstream[a]).length
  const todo = (
    title: string,
    description: string,
    button: string,
    highlight: District | null,
    progress: number,
  ) =>
    ({ title, description, button, highlight, progress, phase, pending, ready, trouble }) satisfies Task & {
      progress: number
      phase: number
      pending: typeof pending
      ready: number
      trouble: typeof trouble
    }
  if (phase === 0) {
    if (!trouble)
      return todo(
        'Sieć gotowa~Network ready',
        'Osiem modułów działa. Wpuść pierwszą partię zdarzeń.~Eight modules online. Admit the first batch.',
        'Uruchom system~Start the system',
        null,
        20,
      )
    return todo(
      labels[trouble.module],
      trouble.hint,
      trouble.agent
        ? 'Wybierz agenta~Choose agent'
        : g.wires[trouble.module]
          ? 'Popraw połączenie~Edit connection'
          : 'Połącz moduł~Connect module',
      owners[trouble.module],
      ((ready - 1) / 7) * 20,
    )
  }
  if (phase === 1) {
    if (g.recovered)
      return todo('Łącze aktywne~Link restored', g.notice, 'Wznów kolejkę~Resume queue', j.district, 79)
    if (j.stage === 'queue')
      return todo(
        '6 zdarzeń~6 events',
        'Zobacz, co trafiło do kolejki. Możesz nadać priorytet wybranemu zadaniu.~Inspect the queue. Pick an event to prioritise it.',
        'Klasyfikuj zdarzenia~Classify events',
        'b-ai',
        23,
      )
    if (j.stage === 'ai')
      return todo(
        'Klasyfikacja~Classification',
        'Rozpoznano cztery zapytania i dwa zdarzenia systemowe.~Four enquiries and two system events identified.',
        'Rozdziel zadania~Route tasks',
        'b-ai',
        27,
      )
    const n = g.jobs.filter((a) => a.stage === 'crm').length
    if (n)
      return todo(
        'Leady w CRM~CRM leads',
        n === 4
          ? 'Każda firma ma osobne dane. CRM przyjmuje dwa zgłoszenia na krok.~Data is isolated by business. CRM accepts two leads at a time.'
          : 'Zapisano 2 z 4 zgłoszeń. Pierwsze mogą już trafić do kalkulatorów.~2 of 4 saved. Calculators can process the first two.',
        'Zapisz 2 leady~Save 2 leads',
        'b-crm',
        n === 4 ? 30 : 34,
      )
    return todo(
      'Cztery sprawy~Four cases',
      'Zakończ kalkulacje i sprawdź połączenia z usługami.~Finish the estimates and check service connectivity.',
      'Sprawdź integracje~Check integrations',
      'starcars',
      38,
    )
  }
  if (phase === 2)
    return todo('Awaria systemu~System failure', g.notice, 'Zbadaj awarię~Diagnose failure', j.district, 48)
  if (phase === 3)
    return todo(
      'Odzyskaj kolejkę~Restore the queue',
      prev?.code && prev.code >= 400
        ? g.notice
        : 'Dobierz reguły obsługi awarii na podstawie odpowiedzi usługi.~Use the response to select recovery rules.',
      'Ustaw reguły~Set recovery rules',
      j.district,
      63,
    )
  if (phase === 4)
    return todo(
      pending[0].title,
      'Sprawdź szkic. Tylko zatwierdzone operacje trafią do wyniku symulacji.~Check the draft. Only approved operations are committed locally.',
      'Oceń szkic~Review draft',
      pending[0].district,
      80 + (4 - pending.length) * 5,
    )
  return todo(
    'Systemy połączone~Systems united',
    'Wszystkie zdarzenia mają wynik. Zobacz, jak Twoje decyzje zmieniły obieg danych.~Every event is resolved. Review how your decisions shaped the network.',
    'Zobacz wynik~View results',
    null,
    100,
  )
}
