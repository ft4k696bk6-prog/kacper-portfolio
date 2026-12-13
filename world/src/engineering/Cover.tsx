// Vector covers recovered from the original Engineering project cards.
const grid = (
  <g opacity=".17">
    {Array.from({ length: 15 }, (_, i) => (
      <path key={i} d={`M-50 ${i * 20 - 160}l400 200M-50 ${i * 20 + 40}l400 -200`} />
    ))}
  </g>
)
const covers = [
  <svg viewBox="0 0 280 182" fill="none" stroke="currentColor" aria-hidden="true">
    {grid}
    <g strokeLinejoin="round">
      <g transform="translate(0 42)">
        <path d="M69 68v9q0 4 5 7l60 30q6 3 12 0l60-30q5-3 5-7v-9" fill="#0f2344" />
        <path d="M74 62l60-30q6-3 12 0l60 30q10 6 0 12l-60 30q-6 3-12 0L74 74q-10-6 0-12Z" fill="#15325d" />
        <path d="M87 85l9 4.5m4 2 4 2m86-8 9-4" stroke="#cadfff" strokeWidth="2" />
      </g>
      <g transform="translate(0 21)">
        <path d="M69 68v9q0 4 5 7l60 30q6 3 12 0l60-30q5-3 5-7v-9" fill="#0f2344" />
        <path d="M74 62l60-30q6-3 12 0l60 30q10 6 0 12l-60 30q-6 3-12 0L74 74q-10-6 0-12Z" fill="#15325d" />
        <path d="M87 85l9 4.5m4 2 4 2m86-8 9-4" stroke="#cadfff" strokeWidth="2" />
      </g>
      <g transform="translate(0 0)">
        <path d="M69 68v9q0 4 5 7l60 30q6 3 12 0l60-30q5-3 5-7v-9" fill="#0f2344" />
        <path d="M74 62l60-30q6-3 12 0l60 30q10 6 0 12l-60 30q-6 3-12 0L74 74q-10-6 0-12Z" fill="#1c4179" />
        <path d="M87 85l9 4.5m4 2 4 2m86-8 9-4" stroke="#cadfff" strokeWidth="2" />
      </g>
      <g transform="matrix(.92 .46 -.92 .46 140 40)" stroke="#d4e8ff" strokeWidth="2">
        <circle cx="15" cy="18" r="8" />
        <path d="M2 42v-4q0-9 13-9t13 9v4zM34 14h25M34 23h21M34 32h14" />
      </g>
    </g>
  </svg>,
  <svg viewBox="0 0 280 182" fill="none" stroke="currentColor" aria-hidden="true">
    {grid}
    <g transform="translate(0 -3)">
      <g transform="translate(57 59) skewY(-15)">
        <rect width="118" height="84" rx="10" fill="#251b48" />
        <path d="M10 15h18m4 0h6M10 23h32M10 69h28m5 0h19" stroke="#e1ceff" strokeWidth="2" />
        <g transform="translate(74 37)" strokeWidth="2" stroke="#f4ecff">
          <path d="M0 0h12v12H0zM20 0h12v12H20zM0 20h12v12H0zM5 5h2v2H5zM25 5h2v2h-2zM5 25h2v2H5zM19 18v6h6v7m6-14v9m-13 3v3m8-14h-5m9 12v2" />
        </g>
        <path d="M11 45h48" stroke="#e8dcff" strokeWidth="6" strokeLinecap="round" strokeDasharray="0 11" />
      </g>
      <g transform="translate(78 69) skewY(-15)">
        <rect width="118" height="84" rx="10" fill="#392460" />
        <path d="M10 15h18m4 0h6M10 23h32M10 69h28m5 0h19" stroke="#e1ceff" strokeWidth="2" />
        <g transform="translate(74 37)" strokeWidth="2" stroke="#f4ecff">
          <path d="M0 0h12v12H0zM20 0h12v12H20zM0 20h12v12H0zM5 5h2v2H5zM25 5h2v2h-2zM5 25h2v2H5zM19 18v6h6v7m6-14v9m-13 3v3m8-14h-5m9 12v2" />
        </g>
        <path d="M11 45h48" stroke="#e8dcff" strokeWidth="6" strokeLinecap="round" strokeDasharray="0 11" />
      </g>
      <g transform="translate(99 79) skewY(-15)">
        <rect width="118" height="84" rx="10" fill="#51358c" />
        <path d="M10 15h18m4 0h6M10 23h32M10 69h28m5 0h19" stroke="#e1ceff" strokeWidth="2" />
        <g transform="translate(74 37)" strokeWidth="2" stroke="#f4ecff">
          <path d="M0 0h12v12H0zM20 0h12v12H20zM0 20h12v12H0zM5 5h2v2H5zM25 5h2v2h-2zM5 25h2v2H5zM19 18v6h6v7m6-14v9m-13 3v3m8-14h-5m9 12v2" />
        </g>
        <path d="M11 45h48" stroke="#e8dcff" strokeWidth="6" strokeLinecap="round" strokeDasharray="0 11" />
      </g>
    </g>
  </svg>,
  <svg viewBox="0 0 280 182" fill="none" stroke="currentColor" aria-hidden="true">
    {grid}
    <g strokeLinejoin="round" strokeLinecap="round" transform="translate(-9 -3) scale(1.06)">
      <path
        d="M37 110l3-14 8-7 56-23 42-19q13-5 32-1l38 10 18 17 7 3 2 20-10 9-127 46-57-10-14-10Z"
        fill="#0e3438"
      />
      <path d="M37 110l18 11 47 7 29-19 18-16 82-25M48 90l49 9 23 11 10-1m-27-43 50 10 23-25-30-4M53 91l50-22 48 10-44 21M98 123l21-10-8-4-27 4zM41 96l15 10-8-12zm18 17 17 3 6 8-19-3zM36 131l19 5 47 6 9-5M55 129l27 4m28-31 45-20 18-20 12-10 26 6 8 8-64 16m30-30-4 22m-9 7-2 37m5-31 10-3m-45 44 66-24 2-17 13-16m-17 38-63 25" />
      <g transform="translate(128 131) skewY(-19)">
        <ellipse rx="15" ry="21" fill="#09161d" />
        <ellipse rx="10" ry="15" />
        <ellipse rx="3" ry="5" />
        <path d="M0-15v10m0 10v10M-10 0h7m6 0h7M-7-10l5 7m4 6 5 7m-14 0 5-7m4-6 5-7" />
      </g>
      <g transform="translate(222 96) skewY(-19)">
        <ellipse rx="15" ry="21" fill="#09161d" />
        <ellipse rx="10" ry="15" />
        <ellipse rx="3" ry="5" />
        <path d="M0-15v10m0 10v10M-10 0h7m6 0h7M-7-10l5 7m4 6 5 7m-14 0 5-7m4-6 5-7" />
      </g>
    </g>
  </svg>,
  <svg viewBox="0 0 280 182" fill="none" stroke="currentColor" aria-hidden="true">
    {grid}
    <g transform="translate(140 91)">
      <g transform="rotate(30)">
        <path d="M32 0H70l17 17h27M40 7h27l16 16M45-7h14l13-13h26" opacity=".65" />
        <circle cx="98" cy="-20" r="3" />
        <circle cx="83" cy="23" r="2" fill="currentColor" />
        <circle cx="70" r="4" fill="#532916" />
      </g>
      <g transform="rotate(90)">
        <path d="M32 0H70l17 17h27M40 7h27l16 16M45-7h14l13-13h26" opacity=".65" />
        <circle cx="98" cy="-20" r="3" />
        <circle cx="83" cy="23" r="2" fill="currentColor" />
        <circle cx="70" r="4" fill="#532916" />
      </g>
      <g transform="rotate(150)">
        <path d="M32 0H70l17 17h27M40 7h27l16 16M45-7h14l13-13h26" opacity=".65" />
        <circle cx="98" cy="-20" r="3" />
        <circle cx="83" cy="23" r="2" fill="currentColor" />
        <circle cx="70" r="4" fill="#532916" />
      </g>
      <g transform="rotate(210)">
        <path d="M32 0H70l17 17h27M40 7h27l16 16M45-7h14l13-13h26" opacity=".65" />
        <circle cx="98" cy="-20" r="3" />
        <circle cx="83" cy="23" r="2" fill="currentColor" />
        <circle cx="70" r="4" fill="#532916" />
      </g>
      <g transform="rotate(270)">
        <path d="M32 0H70l17 17h27M40 7h27l16 16M45-7h14l13-13h26" opacity=".65" />
        <circle cx="98" cy="-20" r="3" />
        <circle cx="83" cy="23" r="2" fill="currentColor" />
        <circle cx="70" r="4" fill="#532916" />
      </g>
      <g transform="rotate(330)">
        <path d="M32 0H70l17 17h27M40 7h27l16 16M45-7h14l13-13h26" opacity=".65" />
        <circle cx="98" cy="-20" r="3" />
        <circle cx="83" cy="23" r="2" fill="currentColor" />
        <circle cx="70" r="4" fill="#532916" />
      </g>
      <path d="M0-51 45-26V25L0 51-45 25v-51Z" fill="#3c2119" />
      <path d="M0-40 35-20V20L0 40-35 20v-40ZM0 0 35-20M0 0v40M0 0-35-20" />
      <path
        d="M0-23 20-12V12L0 23-20 12v-24ZM0 0 20-12M0 0v23M0 0-20-12"
        fill="#d97839"
        fillOpacity=".45"
        stroke="#ffe0bf"
      />
    </g>
  </svg>,
  <svg viewBox="0 0 280 182" fill="none" stroke="currentColor" aria-hidden="true">
    {grid}
    <g strokeWidth="1.5" strokeLinejoin="round">
      <path d="M66 54l126-24 21 13v73l-40 8-11 20-14-15-62 12-20-13Z" fill="#341e43" />
      <path d="M86 67l127-24v73l-40 8-11 20-14-15-62 12Z" fill="#623060" />
      <path d="M66 54l20 13v74M100 83l52-10m-52 20 34-7" />
      <g transform="translate(134 104) skewY(-11)" stroke="#ffe0f4" strokeLinecap="round" strokeWidth="2">
        <path d="M-25 -5V5m7-16v22m7-17V6m7-24v36m7-31v26m7-20V7m7-9V2m7-8V6m7-10V4" />
        <path d="M43 -13Q55-13 55-25Q55-13 67-13Q55-13 55-1Q55-13 43-13Z" fill="#ffb5e5" />
      </g>
    </g>
  </svg>,
]
const colors = ['#76afff', '#c099ff', '#64e4d7', '#ffab72', '#ff9acf']
export function Cover({ index }: { index: number }) {
  return (
    <div className="eng-cover" style={{ color: colors[index] }}>
      {covers[index]}
    </div>
  )
}
