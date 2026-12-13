import { ArrowRight, LayoutGrid } from 'lucide-react'
import { useEffect, useRef } from 'react'

function Title() {
  return (
    <h1 aria-label="BERNECKI.DEV">
      <svg aria-hidden="true" viewBox="0 0 974 86" fill="currentColor">
        <defs>
          <path id="letterE" d="M0 1H71V19H21V35H67V51H21V67H71V85H0Z" />
        </defs>
        <path
          fillRule="evenodd"
          d="M0 1H55Q80 1 80 22V26Q80 38 68 42Q82 45 82 59V63Q82 85 57 85H0ZM21 18V35H52Q59 35 59 28V25Q59 18 52 18ZM21 51V68H54Q61 68 61 61V58Q61 51 54 51Z"
        />
        <use href="#letterE" x="92" />
        <path
          transform="translate(174)"
          fillRule="evenodd"
          d="M0 1H54Q82 1 82 26V33Q82 51 65 56L85 85H60L42 58H21V85H0ZM21 19V41H52Q61 41 61 32V28Q61 19 52 19Z"
        />
        <path transform="translate(268)" d="M0 1H26L66 55V1H87V85H62L21 30V85H0Z" />
        <use href="#letterE" x="368" />
        <path
          transform="translate(448)"
          d="M86 34H64Q64 19 50 19H37Q22 19 22 35V51Q22 67 37 67H50Q64 67 64 52H86Q86 86 53 86H34Q0 86 0 53V33Q0 0 34 0H53Q86 0 86 34Z"
        />
        <path transform="translate(545)" d="M0 1H21V33H31L60 1H87L49 41L89 85H60L31 52H21V85H0Z" />
        <path d="M641 1H663V85H641Z" />
        <path fill="var(--lime)" d="M675 65H695V85H675Z" />
        <path
          transform="translate(707)"
          fillRule="evenodd"
          d="M0 1H50Q86 1 86 35V51Q86 85 50 85H0ZM22 20V66H47Q64 66 64 50V36Q64 20 47 20Z"
        />
        <use href="#letterE" x="803" />
        <path d="M879 1H903L926 63L950 1H973L939 85H913Z" />
      </svg>
    </h1>
  )
}

export function Gate({
  still,
  go,
  active,
  interactive,
}: {
  interactive: boolean
  still: boolean
  go: () => void
  active: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (still || !active) return
    const onMove = (e: PointerEvent) => {
      if (!ref.current || e.pointerType !== 'mouse') return
      ref.current.style.setProperty('--dx', (e.clientX / innerWidth - 0.5) * -13 + 'px')
      ref.current.style.setProperty('--dy', (e.clientY / innerHeight - 0.5) * -10 + 'px')
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [still, active])
  return (
    <div className={'gate' + (active ? '' : ' gone')} aria-hidden={!active}>
      <div className="plate" ref={ref}>
        <svg
          className="current"
          viewBox="0 0 1000 563"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            id="trail"
            d="M559 568 C573 531 492 510 661 485 S629 451 740 434"
            stroke="#dcff39"
            strokeWidth="2.4"
            strokeDasharray="19 390"
          />
          <path d="M743 314V0" stroke="white" strokeWidth="2" strokeDasharray="15 370" />
          <path
            d="M666 273C622 186 696 79 790 127M818 258C864 154 763 63 687 148"
            stroke="#d3ff43"
            strokeWidth="1.5"
            strokeDasharray="6 510"
          />
        </svg>
        <div className="burst" />
        {interactive && (
          <button className="beacon mono" onClick={go} aria-label="The Core">
            <i />
            <span>THE CORE</span>
          </button>
        )}
      </div>
      <div className="haze" />
      <div className="dust">
        {Array.from({ length: 48 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 83) % 100) + '%',
              top: ((i * 119) % 100) + '%',
              animationDelay: -i * 1.73 + 's',
              animationDuration: 8 + (i % 6) * 2 + 's',
            }}
          />
        ))}
      </div>
    </div>
  )
}
export function Intro({ pl, enter, portfolio }: { pl: boolean; enter: () => void; portfolio: () => void }) {
  return (
    <main className="intro">
      <div className="eyebrow mono">
        <i /> {pl ? 'ARCHITEKT SYSTEMÓW' : 'THE SYSTEMS ARCHITECT'}
      </div>
      <Title />
      <p>
        {pl ? (
          <>
            Tworzę oprogramowanie.
            <br />
            Łączę je w sprawne systemy.
          </>
        ) : (
          <>
            I don’t just build software.
            <br />I make systems work together.
          </>
        )}
      </p>
      <div className="actions">
        <button className="cta" onClick={enter}>
          {pl ? 'Wejdź do świata' : 'Enter the world'}
          <ArrowRight size={20} />
        </button>
        <button onClick={portfolio} className="cta secondary">
          <LayoutGrid size={17} />
          {pl ? 'Portfolio' : 'Quick portfolio'}
        </button>
      </div>
    </main>
  )
}
