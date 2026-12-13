import {
  channels,
  intents,
  load,
  modules,
  total,
  type Action,
  type Channel,
  type Game,
  type Intent,
  type Line,
  type Message,
  type Panel,
} from './engine.ts'

type Choice = { label: string; detail?: string; action: Action }
export type Step = {
  key: string
  kind: 'channel' | 'mapping' | 'wire' | 'classify' | 'staff' | 'contact' | 'budget' | 'approve' | 'done'
  panel: Panel
  index: number
  title: string
  cta: string
  detail: string
  action?: Action
  select?: number
  choices?: Choice[]
  id?: number
}

const translate = (pl: boolean) => (polish: string, english: string) => (pl ? polish : english)
const channelName = (channel: Channel, pl: boolean) =>
  (pl
    ? { email: 'E-mail', form: 'Formularz', chat: 'Czat' }
    : { email: 'Email', form: 'Form', chat: 'Chat' })[channel]
const category = (intent: Intent, pl: boolean) =>
  (pl
    ? { website: 'Strona WWW', automation: 'Automatyzacja', support: 'Wsparcie' }
    : { website: 'Website', automation: 'Automation', support: 'Support' })[intent]
// Names mirror the physical ports in modules.ts, in wiring order.
const ports = (pl: boolean) =>
  pl
    ? ['Skrzynka', 'AI', 'CRM', 'Opiekun', 'Zadanie', 'Oferta']
    : ['Inbox', 'AI', 'CRM', 'Assign', 'Task', 'Offer']
const money = (n: number, pl: boolean) => n.toLocaleString(pl ? 'pl-PL' : 'en-US') + (pl ? ' zł' : ' PLN')

// Keep every service, and preserve quantities unless even one PLN per unit would
// exceed the budget. The player reviews and explicitly saves this proposal.
function fitBudget(lines: Line[], budget: number) {
  const proposal = lines.map((l) => ({ ...l }))
  let tooMany = lines.reduce((sum, line) => sum + line.qty, 0) - budget
  for (let i = proposal.length - 1; i >= 0 && tooMany > 0; i--) {
    const line = proposal[i]
    const cut = Math.min(line.qty - 1, tooMany)
    line.qty -= cut
    tooMany -= cut
  }
  let over = total(proposal) - budget
  for (let i = proposal.length - 1; i >= 0 && over > 0; i--) {
    const line = proposal[i]
    const cut = Math.min(line.price - 1, Math.ceil(over / line.qty))
    line.price -= cut
    over -= cut * line.qty
  }
  return proposal
}

// Respect the current routing rule. One-off manual reassignment is also
// available for colleagues with free capacity, without changing global rules.
function staffing(game: Game, m: Message, pl: boolean) {
  const t = translate(pl)
  const candidates = game.team.filter((person) =>
    game.rule === 'fixed'
      ? person.id === game.fixed
      : game.rule === 'skill'
        ? person.skill === m.intent
        : true,
  )
  const target = candidates.find((p) => p.skill === m.intent) ?? candidates[0]
  const choices: Choice[] = []
  for (const person of [target, ...game.team.filter((p) => p !== target)]) {
    const used = load(game, person.id)
    const free = person.available && used < person.capacity
    if (free) {
      choices.push({
        label: t('Przypisz', 'Assign') + ' · ' + person.name,
        detail: t('Jedna sprawa', 'This case only') + ' · ' + used + '/' + person.capacity,
        action: { type: 'assign', staff: person.id, id: m.id },
      })
    } else if (candidates.includes(person)) {
      const available = !person.available
      choices.push({
        label:
          (available ? t('Włącz dyżur', 'Start shift') : t('Zwiększ limit', 'Raise limit')) +
          ' · ' +
          person.name,
        detail: available ? category(person.skill, pl) : person.capacity + ' → ' + (person.capacity + 1),
        action: available
          ? { type: 'staff', id: person.id, available: true }
          : { type: 'staff', id: person.id, capacity: person.capacity + 1 },
      })
    }
  }
  return {
    index: game.team.indexOf(target),
    title: target.available
      ? t('Brakuje miejsca na kolejne zadanie', 'No room for another task')
      : t('Opiekun jest poza dyżurem', 'The owner is off duty'),
    detail:
      target.name +
      ' · ' +
      category(target.skill, pl) +
      ' · ' +
      load(game, target.id) +
      '/' +
      target.capacity,
    ...(choices.length === 1
      ? { cta: choices[0].label, action: choices[0].action }
      : { cta: t('Wybierz opiekuna', 'Choose an owner'), choices }),
  }
}

/** Derive a single next move from the first unresolved record. No scripted
 * tutorial position is saved, so edits, replays and manual repairs all work. */
export function advise(game: Game, pl: boolean, pending: number): Step {
  const t = translate(pl)
  const m = game.messages.find((x) => !x.done)
  if (!m)
    return {
      key: game.scenario + '-won',
      kind: 'done',
      panel: 'logs',
      index: -1,
      title: t('Wszystkie sprawy zamknięte', 'All cases closed'),
      detail: t('Zespół obsłużył wszystkie zapytania.', 'Your team handled every enquiry.'),
      cta: t('Zobacz podsumowanie', 'View summary'),
    }
  const { id, channel, stage } = m
  const code = m.fault?.code ?? ''
  const key = [game.scenario, id, stage, code].join('-')
  const base = { id, key, index: -1 }
  if (code.startsWith('DISCONNECTED_')) {
    const name = channelName(channel, pl)
    return {
      ...base,
      kind: 'channel',
      panel: 'integrations',
      index: channels.indexOf(channel),
      title: t('Wiadomość czeka na odbiór', 'A message is waiting'),
      detail: name + t(' · kanał odłączony', ' · disconnected'),
      cta: t('Podłącz ', 'Connect ') + name.toLowerCase(),
      action: { type: 'channel', channel, on: true },
    }
  }
  if (code.startsWith('BAD_MAPPING_')) {
    return {
      ...base,
      kind: 'mapping',
      panel: 'integrations',
      index: channels.indexOf(channel),
      title: t('Gdzie jest adres e-mail?', 'Which field holds the email?'),
      detail: t('CRM odczytuje błędne pole formularza.', 'The CRM reads the wrong form field.'),
      cta: t('Wskaż pole e-mail', 'Pick the email field'),
      choices: (['email', 'contact', 'name'] as const).map((field) => ({
        label: 'form.' + field,
        detail: m.payload[field] ?? t('Brak wartości', 'Empty'),
        action: { type: 'mapping', field },
      })),
    }
  }
  if (code.startsWith('LINK_')) {
    const source = modules.indexOf(stage)
    const next = source + 1
    const to = modules[next]
    const selected = pending === source
    const labels = ports(pl)
    const fromLabel = labels[source],
      toLabel = labels[next]
    const detail = [
      t('AI określi temat wiadomości.', 'AI will identify the topic.'),
      t('CRM zapisze dane klienta.', 'CRM will save the customer details.'),
      t('Nowy lead potrzebuje opiekuna.', 'The new lead needs an owner.'),
      t('Opiekun potrzebuje zadania.', 'The owner needs a task.'),
      t('Po kontakcie powstanie szkic oferty.', 'Contact will trigger a quote draft.'),
    ][source]
    return {
      ...base,
      key: key + '-' + pending,
      kind: 'wire',
      panel: 'flow',
      index: selected ? next : source,
      title: fromLabel + ' → ' + toLabel,
      detail,
      cta: selected
        ? t('Połącz z modułem ', 'Connect to ') + toLabel
        : t(stage === 'inbox' ? 'Wybierz moduł ' : 'Wybierz ', 'Select ') + fromLabel,
      ...(selected ? { action: { type: 'link' as const, from: stage, to } } : { select: source }),
    }
  }
  if (code === 'LOW_CONFIDENCE' || code.startsWith('CATEGORY_')) {
    return {
      ...base,
      kind: 'classify',
      panel: 'inbox',
      title: t('Czego potrzebuje klient?', 'What does the customer need?'),
      detail:
        code === 'LOW_CONFIDENCE'
          ? t('Pewność AI', 'AI confidence') + ' · ' + m.confidence + '%'
          : t('Kategoria nie pasuje do treści.', 'The category does not match the request.'),
      cta: t('Wybierz kategorię', 'Choose a category'),
      choices: intents.map((intent) => ({
        label: category(intent, pl),
        action: { type: 'classify', intent, id },
      })),
    }
  }
  if (m.fault?.panel === 'team') {
    return { ...base, kind: 'staff', panel: 'team', ...staffing(game, m, pl) }
  }
  if (m.quote) {
    const lines = m.quote.lines
    if (m.budget != null && total(lines) > m.budget) {
      const adjusted = fitBudget(lines, m.budget)
      return {
        ...base,
        kind: 'budget',
        panel: 'offers',
        title: t('Oferta przekracza budżet', 'The quote exceeds the budget'),
        detail: t('Nowa wycena', 'Revised total') + ' · ' + money(total(adjusted), pl),
        cta: t('Zapisz korektę', 'Save adjustment'),
        action: { type: 'quote', id, lines: adjusted },
      }
    }
    return {
      ...base,
      kind: 'approve',
      panel: 'offers',
      title: t('Sprawdź ofertę', 'Review the quote'),
      detail: t('Wycena mieści się w budżecie.', 'The quote fits the budget.'),
      cta: t('Zatwierdź ofertę', 'Approve quote'),
      action: { type: 'approve', id },
    }
  }
  const support = m.intent === 'support'
  const owner = game.team.find((p) => p.id === m.owner)
  return {
    ...base,
    kind: 'contact',
    panel: 'inbox',
    title: support
      ? t('Odpowiedz na zgłoszenie', 'Reply to the support request')
      : t('Ustal zakres wyceny', 'Confirm the scope'),
    detail: [owner?.name, m.intent && category(m.intent, pl)].filter(Boolean).join(' · '),
    cta: support ? t('Odpowiedz i zamknij', 'Reply and close') : t('Potwierdź kontakt', 'Confirm contact'),
    action: { type: 'contact', id },
  }
}

// A successful action often raises a NEW fault further down the route.
// Report the actual change, not the most recent (possibly unrelated) log.
export function feedback(
  before: Game,
  after: Game,
  action: Action,
  pl: boolean,
): { text: string; error: boolean } {
  const t = translate(pl)
  const first = after.events.find((e) => e.id === before.events[0].id + 1)
  const ok = (text: string) => ({ text, error: false })
  const error = (text: string) => ({ text, error: true })
  const message = (id: number) => after.messages.find((m) => m.id === id)
  const owner = (id: string) => after.team.find((p) => p.id === id)?.name
  const gained = after.messages.find(
    (m) => m.owner && !before.messages.some((old) => old.id === m.id && old.owner === m.owner),
  )
  const assigned = gained?.owner ? t('Opiekun', 'Owner') + ' · ' + owner(gained.owner) : null
  if (first?.level === 'error') {
    if (action.type === 'link')
      return error(t('Złe połączenie. Wybierz inny moduł.', 'Wrong link. Choose a different module.'))
    const reason = pl ? first.detail.pl : first.detail.en
    return error(
      reason.length <= 46 ? reason : t('Sprawdź dane i spróbuj ponownie.', 'Check the values and try again.'),
    )
  }
  switch (action.type) {
    case 'channel': {
      const wasWaiting = before.messages.find((m) => m.channel === action.channel && !m.email)
      const received = wasWaiting && message(wasWaiting.id)
      if (action.on && received?.email)
        return ok(
          received.lead
            ? t('Wiadomość odebrana · lead zapisany', 'Message received · lead saved')
            : t('Wiadomość odebrana', 'Message received'),
        )
      return ok(
        channelName(action.channel, pl) +
          (action.on ? t(' · połączono', ' · connected') : t(' · odłączono', ' · disconnected')),
      )
    }
    case 'mapping': {
      const waiting = before.messages.find(
        (m) => m.channel === 'form' && m.fault?.code.startsWith('BAD_MAPPING_'),
      )
      if (waiting && !message(waiting.id)?.email)
        return error(t('W tym polu nie ma adresu e-mail.', 'This field contains no email address.'))
      return ok(
        waiting
          ? t('Adres e-mail odczytany', 'Email address found')
          : t('Zmieniono pole e-mail', 'Email field changed'),
      )
    }
    case 'link':
      if (assigned) return ok(t('Połączono · ', 'Connected · ') + assigned)
      return ok(
        before.messages.some((m) => m.stage === action.from && message(m.id)?.quote && !m.quote)
          ? t('Połączono · szkic oferty gotowy', 'Connected · draft quote ready')
          : t('Moduły połączone', 'Modules connected'),
      )
    case 'unlink':
      return ok(t('Rozłączono moduły', 'Modules disconnected'))
    case 'classify':
      if (message(action.id)?.fault?.code.startsWith('CATEGORY_'))
        return error(t('Sprawdź, o co prosi klient.', 'Check the customer’s request.'))
      return ok(t('Kategoria', 'Category') + ' · ' + category(action.intent, pl))
    case 'staff':
      if (assigned) return ok(assigned)
      return ok(
        (owner(action.id) ?? '') +
          ' · ' +
          (action.capacity !== undefined
            ? t('limit ', 'limit ') + action.capacity
            : action.available
              ? t('na dyżurze', 'on duty')
              : t('poza dyżurem', 'off duty')),
      )
    case 'rule':
      return ok(assigned ?? t('Zapisano regułę przydziału', 'Routing rule saved'))
    case 'threshold':
      return ok(t('Próg AI', 'AI threshold') + ' · ' + action.value + '%')
    case 'assign':
      return ok(t('Opiekun', 'Owner') + ' · ' + owner(action.staff))
    case 'retry':
      return message(action.id)?.fault
        ? error(t('Sprawa nadal zablokowana', 'Case still blocked'))
        : ok(t('Wznowiono obsługę', 'Processing resumed'))
    case 'contact': {
      const m = message(action.id)
      if (m?.done) return ok(t('Zgłoszenie zamknięte', 'Support case closed'))
      return ok(
        m?.quote
          ? t('Szkic oferty gotowy', 'Draft quote ready')
          : t('Kontakt potwierdzony', 'Contact confirmed'),
      )
    }
    case 'quote':
      return message(action.id)?.fault?.code.startsWith('BUDGET_')
        ? error(t('Zapisano · nadal ponad budżetem', 'Saved · still over budget'))
        : ok(t('Zapisano wycenę', 'Quote saved'))
    case 'approve':
      return ok(t('Oferta zatwierdzona', 'Quote approved'))
  }
}
