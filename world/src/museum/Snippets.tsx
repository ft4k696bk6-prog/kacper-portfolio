import { useState } from 'react'
import { Check, Play } from 'lucide-react'

// Kacper Bernecki, BerniNutri AI. Source and pinned line range below.
// prettier-ignore
export function macroPercent(value: number, goal: number) {
  if (goal <= 0) return "0%";
  return `${Math.min(100, Math.max(0, Math.round((value / goal) * 100)))}%`;
}

// Kacper Bernecki, Kalkulator leasingu. Source and pinned line range below.
// prettier-ignore
export function formatPLN(value: number): string {
  return new Intl.NumberFormat('pl-PL', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value) + ' zł';
}

// TS source stays readable in the production build. Never evaluate text from the UI.
const snippets = {
  nutri: {
    fn: 'macroPercent',
    url: 'https://github.com/ft4k696bk6-prog/berninutri-portfolio/blob/a70e7bc306376a2e1217ba059a4c2c2dfd53a40d/src/meal-utils.ts#L62-L65',
    path: 'meal-utils.ts · 62–65',
    code: [
      'export function macroPercent(value: number, goal: number) {',
      '  if (goal <= 0) return "0%";',
      '  return `${Math.min(100, Math.max(0, Math.round((value / goal) * 100)))}%`;',
      '}',
    ].join('\n'),
    run: ([value, goal]: number[]) => macroPercent(value, goal),
    cases: [
      [[52, 80], '65%'],
      [[2, 3], '67%'],
      [[-4, 80], '0%'],
      [[20, 0], '0%'],
      [[80, -1], '0%'],
      [[125, 100], '100%'],
    ],
  },
  leasing: {
    fn: 'formatPLN',
    url: 'https://github.com/ft4k696bk6-prog/kalkulator.leasingu-1/blob/5071433c1d874da3b557f9e73425fcd0745a6ce3/packages/web/src/web/lib/calculations.ts#L121-L127',
    path: 'calculations.ts · 121–127',
    code: [
      'export function formatPLN(value: number): string {',
      "  return new Intl.NumberFormat('pl-PL', {",
      "    style: 'decimal',",
      '    minimumFractionDigits: 0,',
      '    maximumFractionDigits: 0,',
      "  }).format(value) + ' zł';",
      '}',
    ].join('\n'),
    run: ([value]: number[]) => formatPLN(value),
    cases: [
      [[12500.75], '12 501 zł'],
      [[0], '0 zł'],
      [[19.49], '19 zł'],
      [[19.5], '20 zł'],
      [[-21.7], '-22 zł'],
    ],
  },
} satisfies Record<
  string,
  {
    fn: string
    url: string
    path: string
    code: string
    run: (input: number[]) => string
    cases: [number[], string][]
  }
>

// Executable regression cases also serve as editable examples in the exhibit.
// The width of the locale-specific grouping space varies between ICU versions.
export function checkExamples(id: keyof typeof snippets) {
  const example = snippets[id]
  return example.cases.map(([args, expected]) => {
    const actual = example.run(args)
    return { args, expected, actual, pass: actual.replace(/[\u00a0\u202f]/g, ' ') === expected }
  })
}

const style = `
.mx-code{display:grid;min-width:0;width:100%;max-width:100%;grid-template-columns:minmax(0,1fr);gap:14px;color:#fbffff;background:#161b1f;border:1px solid #ffffff1f;border-radius:16px;padding:clamp(12px,2vw,20px);font:400 14px/1.5 Inter,system-ui,sans-serif;overflow-wrap:anywhere}
.mx-code,.mx-code *{box-sizing:border-box}
.mx-code p{color:#b6c3c4;font-size:14px;line-height:1.55;margin:0}
.mx-code .mx-scope{font:500 11px/1.5 var(--mono,monospace);letter-spacing:.04em;color:#87f3d9}
.mx-code .mx-name{display:block;font:500 clamp(20px,4vw,27px)/1.2 var(--mono,monospace);letter-spacing:-.05em;color:white;margin-top:5px}
.mx-code form{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(103px,100%),1fr));gap:10px;align-items:end}
.mx-code label{display:grid;gap:6px;min-width:0;color:#d4dfdf;font-size:13px}
.mx-code input,.mx-code button,.mx-code summary,.mx-code a{font:inherit;min-height:44px;min-width:0}
.mx-code input{width:100%;background:#0d1216;color:white;font:500 16px var(--mono,monospace);padding:10px;border:1px solid #ffffff34;border-radius:9px}
.mx-code button,.mx-code a{display:flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;text-decoration:none}
.mx-code button[type=submit]{border:0;border-radius:9px;font-weight:650;color:#0a201f;background:#87f3d9;grid-column:1/-1}
.mx-code button:disabled{opacity:.5;cursor:default}
.mx-code :is(a,button,input,summary):focus-visible{outline:2px solid #87f3d9;outline-offset:3px}
.mx-code output{display:grid;gap:8px;min-height:55px;align-content:center;padding:11px 13px;background:#87f3d90b;border:1px solid #87f3d936;border-radius:10px;color:#87f3d9;font:500 13px/1.5 var(--mono,monospace)}
.mx-code output b{font-size:21px;font-weight:500;line-height:1.1}
.mx-code .mx-range{display:block;height:4px;border-radius:2px;background:#ffffff1a;overflow:hidden}
.mx-code .mx-range i{display:block;height:100%;background:#87f3d9}
.mx-code details{border-top:1px solid #ffffff1c}
.mx-code summary{cursor:pointer;padding:12px 0;font-weight:530;line-height:1.5}
.mx-code pre{display:block;max-width:100%;min-width:0;margin:0;padding:14px;border:0;border-radius:9px;background:#0a0f12;color:#d2ede6;white-space:pre-wrap;overflow-wrap:anywhere;font:500 13px/1.7 var(--mono,monospace)}
.mx-code button.mx-case{display:flex;flex-wrap:wrap;width:100%;justify-content:space-between;border:0;border-top:1px solid #ffffff12;background:transparent;color:#d5dfdf;font:500 12px var(--mono,monospace);text-align:left;padding:9px 0}
.mx-code .mx-case span{display:inline-flex;align-items:center;gap:4px;color:#87f3d9}
.mx-code button:hover,.mx-code a:hover{filter:brightness(1.13);text-decoration:underline}
.mx-code a{justify-content:space-between;flex-wrap:wrap;color:#87f3d9;font-size:13px;border-top:1px solid #ffffff1f;padding-top:10px}
`

export default function Snippets({ en, id }: { en: boolean; id: string }) {
  if (id !== 'nutri' && id !== 'leasing') return null
  return <Example key={id} id={id} en={en} />
}

function Example({ id, en }: { id: keyof typeof snippets; en: boolean }) {
  const t = (pl: string, english: string) => (en ? english : pl)
  const meal = id === 'nutri',
    spec = snippets[id]
  const tests = checkExamples(id)
  const [values, set] = useState(() => spec.cases[0][0].map(String))
  const [result, display] = useState<{ input: number[]; output: string } | null>(null)
  const parsed = values.map((v) =>
    /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(v.trim()) ? Number(v.trim().replace(',', '.')) : Number.NaN,
  )
  const valid = parsed.every(Number.isFinite)
  function run(input: number[]) {
    if (input.every(Number.isFinite)) display({ input, output: spec.run(input) })
  }
  return (
    <section className="mx-code" aria-label={spec.fn}>
      <style>{style}</style>
      <div>
        <span className="mx-scope">
          {meal ? 'BerniNutri AI' : t('Kalkulator leasingu', 'Leasing calculator')} · TypeScript
        </span>
        <strong className="mx-name">{spec.fn}()</strong>
      </div>
      <p>
        {meal
          ? t(
              'Dziennik → pasek realizacji celu. Jak pokazać postęp, gdy cel jest zerowy albo już przekroczony?',
              'Diary → progress bar. What should the bar show if the goal is zero or already exceeded?',
            )
          : t(
              'Obliczenia → podsumowanie. Jak pokazać kwotę w pełnych złotych, zachowując dokładność obliczeń?',
              'Calculation → summary. How do you show whole złotys without losing precision in the underlying calculation?',
            )}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) run(parsed)
        }}
      >
        {values.map((v, i) => (
          <label key={i}>
            {meal
              ? i
                ? t('Cel (g)', 'Goal (g)')
                : t('Spożycie (g)', 'Intake (g)')
              : t('Kwota (PLN)', 'Amount (PLN)')}
            <input
              inputMode="decimal"
              maxLength={14}
              autoComplete="off"
              value={v}
              aria-invalid={!Number.isFinite(parsed[i])}
              onChange={(e) => {
                set(values.map((old, j) => (j === i ? e.target.value : old)))
                display(null)
              }}
            />
          </label>
        ))}
        <button type="submit" disabled={!valid}>
          <Play size={16} aria-hidden />
          {t('Uruchom lokalnie', 'Run locally')}
        </button>
      </form>
      <output aria-live="polite">
        {!valid ? (
          t('Podaj liczbę, np. 12,5.', 'Enter a number, e.g. 12.5.')
        ) : result ? (
          <>
            <span>
              {spec.fn}({result.input.join(', ')})
            </span>
            <b>→ {result.output}</b>
            {meal && (
              <span className="mx-range">
                <i style={{ width: result.output }} />
              </span>
            )}
          </>
        ) : (
          t('Wynik pojawi się po uruchomieniu.', 'Run the function to see its output.')
        )}
      </output>
      <details open>
        <summary>{t('Kod źródłowy', 'Source code')}</summary>
        <pre>{spec.code}</pre>
      </details>
      <p>
        {meal
          ? t(
              'Funkcja chroni przed dzieleniem przez zero, zaokrągla wynik i ogranicza szerokość paska do 0–100%.',
              'The function guards against division by zero, rounds the percentage and clamps the bar to 0–100%.',
            )
          : t(
              'Intl.NumberFormat stosuje polskie grupowanie cyfr i zaokrągla tylko wyświetlaną kwotę. Funkcja zwraca tekst.',
              'Intl.NumberFormat applies Polish digit grouping and rounds the displayed amount only. The return value is a string.',
            )}
      </p>
      <details>
        <summary>
          {t('Testy lokalne', 'Local tests')} · {tests.filter((v) => v.pass).length}/{tests.length}
        </summary>
        <p>{t('Wybierz dane, aby powtórzyć test.', 'Pick a case to run it again.')}</p>
        {tests.map(({ args, pass, expected, actual }) => (
          <button
            type="button"
            className="mx-case"
            key={args.join(',')}
            onClick={() => {
              set(args.map(String))
              run(args)
            }}
          >
            ({args.join(', ')}){' '}
            <span>
              {pass ? <Check size={14} aria-label="OK" /> : t('Oczekiwano ', 'Expected ') + expected + ' · '}
              {actual}
            </span>
          </button>
        ))}
      </details>
      <a href={spec.url} target="_blank" rel="noopener noreferrer">
        Kacper Bernecki <span>{spec.path}</span>
      </a>
    </section>
  )
}
