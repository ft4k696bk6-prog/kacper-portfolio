import { firms, type Kind, type Module } from './factory.ts'

export function words(en: boolean) {
  const t = (a: string, b: string) => (en ? b : a)
  const names: Record<Kind, string> = {
    trigger: 'Trigger',
    webhook: 'Webhook',
    message: t('Wiadomość', 'Message'),
    classifier: t('Klasyfikator', 'Classifier'),
    agent: 'QA Agent',
    condition: t('Warunek', 'Condition'),
    router: 'Router',
    database: t('Baza danych', 'Database'),
    crm: 'CRM',
    delay: t('Czekaj', 'Delay'),
    schedule: t('Harmonogram', 'Schedule'),
    api: 'API Request',
    approval: t('Akceptacja', 'Approval'),
    email: t('Szkic e-mail', 'Email draft'),
    social: t('Szkic posta', 'Social draft'),
    analytics: 'Analytics',
    handler: t('Obsługa błędu', 'Error handler'),
  }
  const labels: Record<string, string> = {
    ok: 'OK',
    yes: t('Tak', 'Yes'),
    no: t('Nie', 'No'),
    duplicate: t('Duplikat pominięty', 'Duplicate skipped'),
    saved: t('Zapis lokalny', 'Local write'),
    approved: t('Zatwierdzono', 'Approved'),
    rejected: t('Odrzucono', 'Rejected'),
    preview: t('Podgląd rekordu', 'Record preview'),
    retry: t('Ponowienie', 'Retry'),
    fallback: t('Ścieżka błędu', 'Error path'),
    running: t('W toku', 'Running'),
    success: t('Gotowe', 'Complete'),
    failed: t('Błąd', 'Failed'),
    approval: t('Do akceptacji', 'In review'),
    trigger: t('Dodaj dokładnie jeden Trigger.', 'Use exactly one Trigger.'),
    cycle: t('Pętla w grafie. Zmień wyjście modułu.', 'Cycle detected. Change a connection.'),
    branches: t('Ustaw dwa różne wyjścia warunku.', 'Choose two different successors.'),
    port: t('To wyjście jest niedostępne.', 'This port is unavailable.'),
    orphan: t('Ustaw istniejący moduł docelowy.', 'Choose an existing module.'),
    handler: t('Błąd API skieruj do obsługi błędu.', 'Connect API failure to an error handler.'),
    detached: t('Połącz moduł z przepływem.', 'Connect this module to the flow.'),
    permission: t('Przyznaj uprawnienie do operacji.', 'Grant permission for this operation.'),
    uncertain: t('Niepewna marka. Potrzebna weryfikacja.', 'Ambiguous brand. Review needed.'),
    classify: t('Przed routingiem dodaj klasyfikator.', 'Classify before routing.'),
    tenant: t('Inna marka. Zmień regułę routera.', 'Wrong organization. Fix routing.'),
    route: t('Ustal markę w routerze.', 'Route to the correct brand.'),
    lead: t('Najpierw przygotuj rekord CRM.', 'Prepare a CRM record first.'),
    draft: t('Przed QA wstaw moduł szkicu.', 'Add a draft before QA.'),
    quality: t('Najpierw sprawdź szkic w QA.', 'Review the draft with QA first.'),
    gate: t('Przed zapisem potrzebna jest akceptacja.', 'Approval required before storage.'),
    unavailable: t('API 503. Zmień tryb lub dodaj obsługę błędu.', 'API 503. Change mode or add a handler.'),
    noerror: t('Obsługa błędu wymaga odpowiedzi 503.', 'Error handling requires a 503.'),
    escalated: t('Eskalacja do człowieka. Sprawdź API.', 'Escalated to a human. Review the API.'),
    unfinished: t('Ścieżka musi zapisać zatwierdzony szkic.', 'The path must store an approved draft.'),
  }
  const options: Record<Kind, string[]> = {
    trigger: firms,
    webhook: ['Webhook', t('Formularz', 'Form')],
    message: [t('Usuń odstępy', 'Trim'), t('Małe litery', 'Lowercase')],
    classifier: [t('Wykryj leada', 'Detect lead'), t('Zapytanie serwisowe', 'Support request')],
    agent: ['QA', 'Research'],
    condition: [
      t('Czy to lead?', 'Is a lead?'),
      t('Czy pilne?', 'Urgent?'),
      t('Czy istnieje szkic?', 'Has draft?'),
    ],
    router: [t('Według intencji', 'By intent'), ...firms],
    database: [t('Lead i szkic', 'Lead and draft'), t('Zadanie i szkic', 'Task and draft')],
    crm: [t('Nowy lead', 'New lead'), t('Ponowny kontakt', 'Follow-up')],
    delay: ['5 s', '30 s', '60 s'],
    schedule: ['+ 5 min', '+ 10 min', '+ 15 min'],
    api: [
      t('Dostępne · 200', 'Available · 200'),
      t('Pojedyncza awaria · 503', 'Fail once · 503'),
      t('Trwała awaria · 503', 'Down · 503'),
    ],
    approval: [t('Decyzja człowieka', 'Human decision')],
    email: [t('Z powitaniem', 'Greeting'), t('Krótki', 'Brief')],
    social: [t('Z powitaniem', 'Greeting'), t('Krótki', 'Brief')],
    analytics: [t('Liczba etapów', 'Steps so far'), t('Koszt', 'Cost')],
    handler: [t('Odczytaj z pamięci', 'Cached data'), t('Przekaż człowiekowi', 'Escalate')],
  }
  const name = (node: Module) => (node.kind === 'agent' && node.option === 1 ? 'Research' : names[node.kind])
  const port = (node: Module, extra = false) =>
    node.kind === 'condition'
      ? labels[extra ? 'no' : 'yes']
      : node.kind === 'api'
        ? extra
          ? '503'
          : '200'
        : t('Wyjście', 'Output')
  return { t, labels, name, options, names, port }
}
