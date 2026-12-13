import { useState, type ReactNode } from 'react'
import {
  Bean,
  Check,
  Coffee,
  Gift,
  History,
  Minus,
  Plus,
  Star,
  WifiOff,
  Wifi,
  Ellipsis,
  Stamp,
  Coins,
  RotateCcw,
  ScanLine,
} from 'lucide-react'
import type { Game, Program, Action, Wallet } from './schema'
export type Text = (pl: string, en: string) => string
export interface Task {
  title: string
  hint: string
  action: string
  run: () => void
  controls?: ReactNode
  progress: number
  disabled?: boolean
}
export interface Context {
  game: Game
  en: boolean
  send: (a: Action) => void
  detail: (title: string, node: ReactNode) => void
  close: () => void
  dev: boolean
  setDev: (d: boolean) => void
}
export const walletName = (w: Wallet) => (w === 'apple' ? 'Apple Wallet' : 'Google Wallet')
export function WalletSwitch({ value, set }: { value: Wallet; set: (w: Wallet) => void }) {
  return (
    <div className="cd-pair">
      {(['apple', 'google'] as const).map((w) => (
        <button key={w} aria-pressed={value === w} onClick={() => set(w)}>
          {walletName(w)}
        </button>
      ))}
    </div>
  )
}
export function Ledger({ game: g, en, id = g.selected }: { game: Game; en: boolean; id?: number }) {
  const [customer, pick] = useState(id)
  const tx = g.tx.filter((x) => x.customer === customer)
  return (
    <>
      <div className="cd-pair">
        {g.customers.map((c) => (
          <button key={c.id} onClick={() => pick(c.id)} aria-pressed={customer === c.id}>
            {c.name} · {c.stamps}
          </button>
        ))}
      </div>
      <p>
        {walletName(g.customers[customer].wallet)} · {g.customers[customer].cardId} · v
        {g.customers[customer].version}
      </p>
      {!tx.length && <p>{en ? 'No purchases yet.' : 'Jeszcze bez zakupów.'}</p>}
      {tx.reverse().map((x) => (
        <div key={x.id} className="cd-line">
          <code>{x.id}</code>
          <span>
            {x.kind === 'purchase' ? (en ? 'Coffee' : 'Kawa') : en ? 'Reward' : 'Nagroda'} · {x.amount} zł
          </span>
          <strong>
            {en ? 'Balance' : 'Saldo'} {x.balance}
          </strong>
        </div>
      ))}
    </>
  )
}
const swatches = ['#C6ED3E', '#222327', '#305644', '#96492f', '#BCCFF3', '#F5CADB']
export function useEarly(
  p: Context,
  step: number,
  setStep: (n: number) => void,
  wallet: Wallet,
  setWallet: (w: Wallet) => void,
): Task {
  const { game: g, send, en, detail, close } = p
  const t: Text = (a, b) => (en ? b : a)
  const [other, wrong] = useState(false)
  const x = g.program,
    c = g.customers[g.selected]
  const update = (patch: Partial<Program>) => send({ type: 'design', patch })
  const stamps = x.type === 'stamps'
  const unit = t(stamps ? 'pieczątek' : 'punktów', stamps ? 'stamps' : 'points')
  if (g.mission === 1) {
    const stages = [
      [
        t('Nazwa i rodzaj karty', 'Name and pass type'),
        t('Wybierz, co goście będą zbierać.', 'Choose what your guests collect.'),
        t('Zaprojektuj wygląd', 'Style the pass'),
      ],
      [
        t('Kolor, znak i tło', 'Colour, mark and backdrop'),
        t('Obróć kartę, żeby obejrzeć obie strony.', 'Rotate the pass to see both sides.'),
        t('Ustaw nagrodę', 'Set a reward'),
      ],
      [
        t('Kiedy wydać nagrodę?', 'When do guests earn a reward?'),
        t('Jedna kawa to ', 'One coffee earns ') +
          (stamps ? t('jedna pieczątka.', 'one stamp.') : t('jeden punkt.', 'one point.')),
        t('Dodaj wiadomość', 'Add a message'),
      ],
      [
        t('Wiadomość dla gości', 'Message for guests'),
        t('Sprawdź wygląd karty w obu portfelach.', 'Check both Wallet previews.'),
        t('Zatwierdź kartę', 'Approve pass'),
      ],
    ]
    const i = Math.max(step - 1, 0),
      [title, hint, action] = stages[i]
    return {
      title,
      hint,
      action,
      run: () => (step === 4 ? send({ type: 'publish' }) : setStep(step + 1)),
      progress: 0.15 + 0.22 * i,
      disabled: (i === 0 && !x.name.trim()) || (i === 2 && !x.reward.trim()),
      controls: (
        <div className="cd-fields" key={i}>
          {i === 0 && (
            <>
              <input
                aria-label={t('Nazwa programu', 'Program name')}
                maxLength={32}
                placeholder={t('Nazwa programu', 'Program name')}
                value={x.name}
                onChange={(e) => update({ name: e.target.value })}
              />
              <div className="cd-pair">
                <button aria-pressed={stamps} onClick={() => update({ type: 'stamps' })}>
                  <Stamp />
                  {t('Pieczątki', 'Stamps')}
                </button>
                <button aria-pressed={!stamps} onClick={() => update({ type: 'points' })}>
                  <Coins />
                  {t('Punkty', 'Points')}
                </button>
              </div>
            </>
          )}
          {i === 1 && (
            <>
              <div className="cd-pair swatches">
                {swatches.map((color) => (
                  <button key={color} aria-label={color} onClick={() => update({ color })}>
                    <i style={{ background: color }}>{x.color === color && <Check size={18} />}</i>
                  </button>
                ))}
              </div>
              <div className="cd-pair">
                {(
                  [
                    ['cup', Coffee, t('Filiżanka', 'Cup')],
                    ['bean', Bean, t('Ziarno', 'Bean')],
                    ['star', Star, t('Gwiazda', 'Star')],
                  ] as const
                ).map(([logo, Icon, label]) => (
                  <button
                    key={logo}
                    onClick={() => update({ logo })}
                    aria-pressed={logo === x.logo}
                    aria-label={label}
                  >
                    <Icon />
                  </button>
                ))}
              </div>
              <div className="cd-pair">
                {(['coffee', 'plain', 'season'] as const).map((background, j) => (
                  <button
                    key={background}
                    aria-pressed={x.background === background}
                    onClick={() => update({ background })}
                  >
                    {[t('Kawa', 'Coffee'), t('Kolor', 'Solid'), t('Sezon', 'Season')][j]}
                  </button>
                ))}
              </div>
            </>
          )}
          {i === 2 && (
            <>
              <div className="cd-line count">
                <button
                  disabled={x.goal <= 2}
                  onClick={() => update({ goal: x.goal - 1 })}
                  aria-label={t('Mniej', 'Decrease')}
                >
                  <Minus />
                </button>
                <strong>
                  {x.goal} {x.goal < 5 ? t(stamps ? 'pieczątki' : 'punkty', unit) : unit}
                </strong>
                <button
                  disabled={x.goal >= 12}
                  onClick={() => update({ goal: x.goal + 1 })}
                  aria-label={t('Więcej', 'Increase')}
                >
                  <Plus />
                </button>
              </div>
              <label>
                <Gift />
                <input
                  aria-label={t('Nagroda', 'Reward')}
                  value={x.reward}
                  onChange={(e) => update({ reward: e.target.value })}
                  placeholder={t('Nagroda', 'Reward')}
                  maxLength={40}
                />
              </label>
            </>
          )}
          {i === 3 && (
            <textarea
              value={x.message}
              maxLength={96}
              rows={2}
              placeholder={t('Wiadomość', 'Message')}
              aria-label={t('Wiadomość', 'Message')}
              onChange={(e) => update({ message: e.target.value })}
            />
          )}
        </div>
      ),
    }
  }
  if (g.mission === 2) {
    const sample = x.name === 'Weekend VIP' ? 'VIP' : 'Weekend VIP'
    if (g.qr === 'idle')
      return {
        title: t('Wybierz program', 'Choose a program'),
        hint: t('Ola chce dołączyć do programu Twojej kawiarni.', 'Ola wants to join your café program.'),
        action: t('Udostępnij kod QR', 'Show QR code'),
        run: () => send({ type: 'share', name: other ? sample : x.name }),
        progress: 0.1,
        controls: (
          <div className="cd-pair">
            <button aria-pressed={!other} onClick={() => wrong(false)}>
              {x.name}
            </button>
            <button aria-pressed={other} onClick={() => wrong(true)}>
              {sample}
            </button>
          </div>
        ),
      }
    if (g.qr === 'shared')
      return {
        title: t('Kod na ladzie', 'Counter QR'),
        hint: t(
          'Ola skanuje kod. Nie potrzebuje dodatkowej aplikacji.',
          'Ola scans the sign. No extra app required.',
        ),
        action: t('Zeskanuj telefonem Oli', 'Scan with Ola’s phone'),
        run: () => send({ type: 'scan' }),
        progress: 0.45,
      }
    return {
      title: t('Wybierz portfel Oli', 'Choose Ola’s Wallet'),
      hint: t('Karta trafi do wirtualnego telefonu.', 'This adds the pass to a simulated phone.'),
      action: t('Dodaj do ', 'Add to ') + walletName(wallet),
      run: () => send({ type: 'issue', wallet }),
      progress: 0.75,
      controls: <WalletSwitch value={wallet} set={setWallet} />,
    }
  }
  const paid = g.tx.some((tx) => tx.id === g.order),
    unlocked = c.stamps >= x.goal,
    won = g.customers.some((c) => c.rewards)
  const ledger = () => detail(t('Historia transakcji', 'Transaction history'), <Ledger game={g} en={en} />)
  const check = () =>
    detail(
      t('Terminal · testy', 'Terminal · tests'),
      <div className="cd-list">
        <button
          onClick={() => {
            send({ type: 'online', value: !g.online })
            close()
          }}
        >
          {g.online ? <WifiOff /> : <Wifi />}
          {g.online ? t('Odłącz sieć', 'Go offline') : t('Przywróć sieć', 'Reconnect')}
        </button>
        <button
          onClick={() => {
            send({ type: 'verify', cardId: g.customers[(c.id + 1) % 3].cardId })
            close()
          }}
        >
          <ScanLine />
          {t('Sprawdź cudzą kartę', 'Check mismatched card')}
        </button>
        <button
          disabled={!paid}
          onClick={() => {
            send({ type: 'stamp' })
            close()
          }}
        >
          <RotateCcw />
          {t('Wyślij ponownie', 'Resend')} {g.order}
        </button>
        <button
          onClick={() => {
            send({ type: 'redeem' })
            close()
          }}
        >
          <Gift />
          {t('Spróbuj wydać nagrodę', 'Attempt reward')}
        </button>
      </div>,
    )
  const task: Task = {
    title: c.name + ' · ' + c.stamps + '/' + x.goal,
    hint: g.order + ' · ' + t('Kawa', 'Coffee') + ' · ' + g.rules.price + ' zł',
    action: t(stamps ? 'Przyznaj pieczątkę' : 'Nalicz punkt', stamps ? 'Add stamp' : 'Add point'),
    run: () => send({ type: 'stamp' }),
    progress: 0.1 + (0.72 * c.stamps) / x.goal,
    controls: (
      <div className="cd-fields">
        <div className="cd-pair">
          {g.customers.map((person) => (
            <button
              key={person.id}
              aria-pressed={c.id === person.id}
              onClick={() => send({ type: 'select', id: person.id })}
            >
              {person.name} · {person.stamps}
            </button>
          ))}
        </div>
        <div className="cd-pair">
          <button onClick={ledger}>
            <History />
            {t('Historia', 'History')}
          </button>
          <button onClick={check}>
            {g.online ? <Ellipsis /> : <WifiOff />}
            {t('Test błędu', 'Test error')}
          </button>
        </div>
      </div>
    ),
  }
  if (!g.online)
    return {
      ...task,
      title: t('Brak połączenia', 'Offline'),
      action: t('Przywróć połączenie', 'Reconnect'),
      run: () => send({ type: 'online', value: true }),
    }
  if (won && c.rewards)
    return {
      ...task,
      title: t('Nagroda wydana', 'Reward redeemed'),
      hint: x.reward,
      progress: 0.96,
      action: t('Sprawdź rozliczenie', 'Check receipts'),
      run: () =>
        detail(
          t('Historia zakupów', 'Receipts'),
          <>
            <button
              className="cd-primary"
              onClick={() => {
                close()
                send({ type: 'history' })
              }}
            >
              {t('Przejdź do symulacji', 'Start simulation')}
            </button>
            <Ledger game={g} id={g.customers.find((z) => z.rewards)!.id} en={en} />
          </>,
        ),
    }
  if (!g.verified)
    return {
      ...task,
      hint: t('Porównaj kartę z zamówieniem.', 'Match the pass to the order.') + ' ' + c.cardId,
      action: t('Zweryfikuj kartę', 'Verify pass'),
      run: () => send({ type: 'verify', cardId: c.cardId }),
    }
  if (unlocked)
    return {
      ...task,
      title: t('Czas na nagrodę', 'Reward unlocked'),
      hint: x.reward,
      action: t('Wydaj nagrodę', 'Redeem reward'),
      run: () => send({ type: 'redeem' }),
    }
  if (paid)
    return {
      ...task,
      hint: t('Zakup zapisany. Zaproś gościa ponownie.', 'Purchase saved. Welcome the guest back.'),
      action: t('Obsłuż kolejny zakup', 'Serve next visit'),
      run: () => {
        send({ type: 'next' })
        send({ type: 'stamp' })
      },
    }
  return task
}
