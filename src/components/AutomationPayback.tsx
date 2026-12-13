"use client"

import { useState } from 'react'
import { Copy, FileSpreadsheet, Check } from 'lucide-react'
import styles from './AutomationPayback.module.css'

export function AutomationPayback({ en }: { en: boolean }) {
  const [copied, setCopied] = useState<'ok' | 'manual' | null>(null)
  const file = en ? '/materialy/automation-payback.xlsx' : '/materialy/zwrot-z-automatyzacji.xlsx'
  const source = en
    ? 'Kacper Bernecki, Automation savings calculator and payback worksheet. https://bernecki.dev/en/tools/automation-savings-calculator#example'
    : 'Kacper Bernecki, Kalkulator oszczędności z automatyzacji i arkusz zwrotu. https://bernecki.dev/narzedzia/kalkulator-oszczednosci-automatyzacji#przyklad'

  async function copySource() {
    try {
      await navigator.clipboard.writeText(source)
      setCopied('ok')
    } catch { setCopied('manual') }
  }

  return <section className={styles.payback} id={en ? 'example' : 'przyklad'}>
    <div>
      <p className={styles.kicker}>{en ? 'Worked example' : 'Przykładowe wyliczenie'}</p>
      <h2>{en ? 'When does automation pay for itself?' : 'Kiedy zwróci się automatyzacja?'}</h2>
      <p>{en
        ? 'A team spends 80 hours a month replying to customers, preparing quotes and updating its CRM. After automation, including time for review, the same work takes 48 hours.'
        : 'Zespół poświęca 80 godzin miesięcznie na odpowiedzi klientom, wyceny i aktualizację CRM. Po automatyzacji te zadania wraz z kontrolą wyników zajmują 48 godzin.'}</p>
      <p>{en
        ? 'This assumes the team puts every recovered hour to productive use. The worksheet also shows what happens at 50% and 75%. Actual cash savings depend on which expenses fall.'
        : 'W tym scenariuszu zespół wykorzystuje cały odzyskany czas na inną pracę. W arkuszu porównasz też warianty 50% i 75%. Oszczędność w gotówce zależy od tego, które wydatki faktycznie spadną.'}</p>
    </div>
    <dl>
      <div><dt>{en ? 'Time recovered' : 'Odzyskany czas'}</dt><dd>80 h − 48 h = 32 h</dd></div>
      <div><dt>{en ? 'Monthly value after software costs' : 'Wartość miesięczna po kosztach narzędzi'}</dt>
        <dd>{en ? '32 × PLN 60 − PLN 200 = PLN 1,720' : '32 × 60 zł − 200 zł = 1 720 zł'}</dd>
      </div>
      <div><dt>{en ? 'Payback on initial investment' : 'Czas zwrotu kosztu wdrożenia'}</dt>
        <dd>{en ? 'PLN 8,600 ÷ PLN 1,720 = 5 months' : '8 600 zł ÷ 1 720 zł = 5 miesięcy'}</dd>
      </div>
    </dl>
    <div className={styles.controls}>
      <a href={file} download><FileSpreadsheet size={18} aria-hidden />{en ? 'Download Excel worksheet' : 'Pobierz arkusz Excel'}</a>
      <button type="button" onClick={copySource}>
        {copied === 'ok' ? <Check size={17} aria-hidden/> : <Copy size={17} aria-hidden/>}
        <span aria-live="polite">{copied === 'ok' ? (en ? 'Source copied' : 'Źródło skopiowane') : (en ? 'Copy citation' : 'Kopiuj źródło')}</span>
      </button>
      {copied === 'manual' && <textarea aria-label={en ? 'Source' : 'Źródło'} value={source} readOnly onFocus={e => e.currentTarget.select()} />}
    </div>
  </section>
}
