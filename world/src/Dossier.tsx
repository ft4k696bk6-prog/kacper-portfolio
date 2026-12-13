import { Diamond } from 'lucide-react'
import { selectedWork } from './work'
import { places } from './data'

export default function Dossier({ id, pl, unlocked }: { id: number; pl: boolean; unlocked: boolean }) {
  const item = selectedWork(pl).find((p) => p.id === id)
  const paths = pl
    ? [
        'Wiadomość → Reguły klasyfikacji → B-CRM → Szkic',
        'Kod QR → Portfel → Skan → Nagroda',
        'Skrzynka → Lead → Zadanie → Oferta',
        'Formularz → Kalkulator → Lead → Oferta',
        'Zużycie → Bilans → Zestaw → B-CRM',
        'Kolejka → Agent → Kontrola jakości → Człowiek',
        'Interfejs → API → Baza → CRM',
      ]
    : [
        'Message → Classification rules → B-CRM → Draft',
        'QR code → Wallet → Scan → Reward',
        'Inbox → Lead → Task → Quote',
        'Form → Calculator → Lead → Offer',
        'Usage → Balance → Sizing → B-CRM',
        'Queue → Agent → QA → Human approval',
        'Interface → API → Database → CRM',
      ]
  return (
    <article className="dossier">
      {unlocked && (
        <div className="mono">
          <Diamond size={15} />
          {places[id][pl ? 4 : 3]}
        </div>
      )}
      <details>
        <summary>{pl ? 'Architektura demonstracji' : 'Demo architecture'}</summary>
        <ol>
          {paths[id].split(' → ').map((part, i) => (
            <li key={part}>
              <span>0{i + 1}</span> {part}
            </li>
          ))}
        </ol>
        {item && (
          <>
            <h4>
              {item.title} · {item.role}
            </h4>
            <p>{item.summary}</p>
            <p>{item.tech}</p>
            <a target="_blank" rel="noreferrer" href={item.study}>
              {pl ? 'Opis realizacji' : 'Case study'}
            </a>
          </>
        )}
      </details>
    </article>
  )
}
