import { lazy, Suspense, useState } from 'react'
import { ArrowDownToLine, ArrowRight, Box, Check, Layers3, Nfc, RotateCcw, RotateCw, Stamp } from 'lucide-react'
import type { Text } from './Early'
import stillImage from './terminal-preview.jpg'
import './terminal.css'

const Bench = lazy(() => import('./TerminalScene').catch(() => ({
  default: function MissingBench({ onFailure }: { onFailure: () => void }) {
    return <span ref={(node) => { if (node) onFailure() }} />
  },
})))
export type TerminalStage = 0 | 1 | 2 | 3

interface TerminalProps {
  en: boolean
  still: boolean
  quality: 'Performance' | 'Balanced' | 'Ultra'
}

export function Terminal({ en, still, quality }: TerminalProps) {
  const t: Text = (pl, english) => en ? english : pl
  const [stage, setStage] = useState<TerminalStage>(0)
  const [cover, setCover] = useState(false)
  const [turn, setTurn] = useState(0)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [staticView, setStaticView] = useState(false)
  const flat = staticView || failed
  const liveModel = ready && !flat
  const journey = [
    {
      label: t('Zbliżenie', 'Tap'),
      title: t('Podejdź z telefonem do tabliczki', 'Bring your phone near the display'),
      detail: t('Tag NFC zawiera adres programu. Zbliż telefon, by odczytać go w symulacji.', 'The NFC tag contains the program URL. Move the phone close to read it in the simulation.'),
      action: t('Zbliż telefon', 'Tap with phone'),
      Icon: Nfc,
    },
    {
      label: t('Zapis karty', 'Save pass'),
      title: t('Telefon odczytał adres programu', 'The phone read the program URL'),
      detail: t('W prawdziwym procesie link otwiera stronę wydawcy. Tutaj karta Luma Café jest zapisywana lokalnie w pokazie.', 'In a live flow the link opens the issuer’s page. Here the Luma Café pass is saved locally in the demo.'),
      action: t('Zapisz w symulacji', 'Save in simulation'),
      Icon: ArrowDownToLine,
    },
    {
      label: t('Wizyta', 'Visit'),
      title: t('Karta Luma Café jest gotowa', 'The Luma Café pass is ready'),
      detail: t('Przy kolejnej wizycie obsługa odczytuje identyfikator karty. Zasymuluj przypisanie pieczątki do tej karty.', 'On the next visit, staff read the pass ID. Simulate recording a stamp against this pass.'),
      action: t('Dodaj pieczątkę', 'Add a stamp'),
      Icon: Stamp,
    },
    {
      label: t('Wizyta', 'Visit'),
      title: t('Pierwsza pieczątka zapisana', 'First stamp recorded'),
      detail: t('Licznik na karcie zmienił się z 0 na 1. Przełącz się na Developer Vision w Cardevo, by prześledzić ścieżkę aktualizacji.', 'The pass counter moved from 0 to 1. Open Developer Vision in Cardevo to trace the update path.'),
      action: t('Rozpocznij od nowa', 'Start again'),
      Icon: RotateCcw,
    },
  ] as const
  const { title, detail, action, Icon } = journey[stage]
  const currentStep = Math.min(stage, 2)
  function advance() {
    setStage(((stage + 1) % journey.length) as TerminalStage)
    setCover(false)
    if (stage === 0 || stage === 3) setTurn(0)
  }

  return (
    <div className="cd-bench" data-stage={stage} data-model={liveModel ? '3d' : flat ? 'static' : 'loading'}>
      <div className="cd-bench-scene">
        <div className="cd-bench-plate">
          <small>{t('Demonstracja lokalna', 'Local simulation')}</small>
          <strong>{t('Od zbliżenia do wizyty', 'From tap to visit')}</strong>
        </div>
        {!liveModel && (
          <img className="cd-bench-fallback" src={stillImage} alt={t('Oryginalny model tabliczki NFC Cardevo', 'Original Cardevo NFC display model')} />
        )}
        {!flat && (
          <Suspense fallback={null}>
            <Bench stage={stage} en={en} still={still} cover={cover} turn={turn} quality={quality}
              onReady={() => setReady(true)} onFailure={() => setFailed(true)} />
          </Suspense>
        )}
        {liveModel && (
          <div className="cd-bench-toolset" role="group" aria-label={t('Oglądanie modelu', 'Model inspection')}>
            <button type="button" onClick={() => setTurn(turn - 1)} title={t('Obróć w lewo', 'Rotate left')} aria-label={t('Obróć w lewo', 'Rotate left')}>
              <RotateCcw />
            </button>
            <button type="button" onClick={() => setTurn(turn + 1)} title={t('Obróć w prawo', 'Rotate right')} aria-label={t('Obróć w prawo', 'Rotate right')}>
              <RotateCw />
            </button>
            <button type="button" className="cd-bench-cover" onClick={() => { setTurn(0); setCover(!cover) }} aria-pressed={cover}>
              <Layers3 />
              {cover ? t('Zamknij pokrywę', 'Close the cover') : t('Zdejmij pokrywę', 'Remove the cover')}
            </button>
          </div>
        )}
      </div>
      <div className="cd-bench-text">
        <ol className="cd-bench-steps" aria-label={t('Etapy demonstracji', 'Demo steps')}>
          {journey.slice(0, 3).map(({ label }, index) => (
            <li key={label} aria-current={index === currentStep && stage < 3 ? 'step' : undefined} data-done={index < stage}>
              <span>{index < stage ? <Check /> : index + 1}</span>{label}
            </li>
          ))}
        </ol>
        <div className="cd-bench-copy" aria-live="polite">
          <div key={stage}>
            <h3>{title}</h3>
            <p>{detail}</p>
          </div>
          <div className="cd-bench-covernote" data-open={cover && liveModel} aria-hidden={!cover || !liveModel}>
            <p>{t('Zdejmowana pokrywa daje dostęp do gniazda tagu NFC (Ø33 mm).', 'The removable cover gives access to the NFC tag recess (33 mm diameter).')}</p>
          </div>
        </div>
        <button className="cd-bench-primary" type="button" onClick={advance}>
          <Icon />
          {action}
          {stage < 3 && <ArrowRight className="cd-bench-arrow" />}
        </button>
        <div className="cd-bench-foot">
          <span>{t('Pokaz nie odczytuje sprzętowego NFC ani nie wydaje kart.', 'The demo uses neither device NFC nor live pass issuance.')}</span>
          {failed
            ? <span>{t('Podgląd statyczny', 'Static view')}</span>
            : <button type="button" onClick={() => { setReady(false); setStaticView(!staticView); setCover(false); setTurn(0) }}>
                <Box /> {staticView ? t('Pokaż model 3D', 'View in 3D') : t('Widok statyczny', 'Static view')}
              </button>}
        </div>
      </div>
    </div>
  )
}
