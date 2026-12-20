export const places = [
  [
    'The Core',
    'Artificial intelligence',
    'Sztuczna inteligencja',
    'AI orchestration',
    'Orkiestracja AI',
    'core',
  ],
  [
    'Cardevo',
    'Digital wallets',
    'Cyfrowe portfele',
    'Wallet loyalty design',
    'Systemy lojalnościowe',
    'cardevo',
  ],
  [
    'B-CRM',
    'Business automation',
    'Automatyzacja biznesu',
    'Sales workflows',
    'Procesy sprzedażowe',
    'b-crm',
  ],
  [
    'StarCars',
    'Automotive technology',
    'Technologie motoryzacyjne',
    'Import cost modelling',
    'Modelowanie kosztów importu',
    'starcars',
  ],
  [
    'Re-Energy',
    'Energy & engineering',
    'Energia i inżynieria',
    'Energy flow modelling',
    'Modelowanie przepływów energii',
    're-energy',
  ],
  [
    'B-AI',
    'Autonomous operations',
    'Autonomiczne operacje',
    'Human-in-the-loop AI',
    'Nadzór człowieka nad AI',
    'orchestrator',
  ],
  [
    'The Lab',
    'Technology playground',
    'Laboratorium technologii',
    'System architecture',
    'Architektura systemów',
    'lab',
  ],
]
export const number = (id: number) => String(id + 1).padStart(2, '0')
export const coords = places.map((_, i) => [
  Math.cos(((i - 1) * Math.PI) / 3) * (i ? 20 : 0),
  Math.sin(((i - 1) * Math.PI) / 3) * (i ? 20 : 0),
])
export const read = <T>(key: string, fallback: T): T => {
  try {
    return JSON.parse(localStorage.getItem('bw:' + key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}
export const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem('bw:' + key, JSON.stringify(value))
  } catch {}
}
