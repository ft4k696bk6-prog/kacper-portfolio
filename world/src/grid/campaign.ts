import { defaults, day, devices, type Device, type Weather, type Config, type Frame } from './engine.ts'
export const steps = [
  ['Dom po zmroku', 'After sunset'],
  ['Dach pełen energii', 'Build your solar roof'],
  ['W rytmie słońca', 'Follow the sun'],
  ['Magazyn energii', 'Store the energy'],
  ['Sterownik EMS', 'Smart controller'],
  ['Ładowanie auta', 'Charge the future'],
  ['Blackout', 'Blackout'],
  ['Bilans inwestycji', 'Optimize the economics'],
  ['Od leada do oferty', 'From lead to offer'],
  ['Twój system', 'Your system'],
]
export type View = 'home' | 'cut' | 'roof' | 'battery' | 'ev' | 'wide' | 'industry' | 'xray'
export const views: View[] = ['home', 'roof', 'home', 'battery', 'xray', 'ev', 'wide', 'home', 'home', 'home']
export const times = [79, 48, 48, 61, 57, 51, 79, 52, 59, 76]
export type State = {
  c: Config
  tick: number
  weather: Weather
  mission: number
  reached: number
  hours: number
  test: boolean
  report: null | Report
  log: string[]
  read: boolean
  visited: Weather[]
  client: string
  previous?: Config
}
export function fresh(): State {
  return {
    c: defaults(),
    tick: 79,
    weather: 'sun',
    mission: 1,
    reached: 1,
    hours: 3,
    test: false,
    report: null,
    log: [],
    read: false,
    visited: [],
    client: '',
  }
}
export function restore(saved: State | null): State {
  if (
    !saved ||
    !saved.c ||
    !Array.isArray(saved.c.panels) ||
    !saved.c.devices ||
    !steps[saved.mission - 1] ||
    !Number.isInteger(saved.tick) ||
    saved.tick < 0 ||
    saved.tick > 95
  )
    return fresh()
  const initial = fresh()
  const c = changes(initial.c, saved.c)
  c.devices = { ...initial.c.devices, ...saved.c.devices }
  if (!c.rule || !devices.includes(c.rule.target)) c.rule = initial.c.rule
  c.essential = Array.isArray(c.essential)
    ? [...new Set(c.essential.filter((id) => devices.includes(id)))]
    : initial.c.essential
  const hours = Number.isInteger(saved.hours) && saved.hours >= 1 && saved.hours <= 4 ? saved.hours : 3
  const weather = (['sun', 'cloud', 'overcast', 'rain', 'winter'] as Weather[]).includes(saved.weather)
    ? saved.weather
    : 'sun'
  const report = saved.report ? audit(c, weather, hours) : null
  return {
    ...initial,
    ...saved,
    c,
    weather,
    hours,
    report,
    log: Array.isArray(saved.log) ? saved.log : [],
    visited: Array.isArray(saved.visited) ? saved.visited : [],
  }
}
export type Report = {
  ok: boolean
  missing: number
  lost: number
  begin: number
  end: number
  first: number
  reason: 'mode' | 'reserve' | 'power' | 'off' | 'ok'
  duration: number
}
export function audit(c: Config, weather: Weather, hours: number): Report {
  const frames = day(c, weather, hours).slice(80, 80 + hours * 4)
  const failure = frames.find((f) => f.essentialUnmet > 1e-6)
  const noCritical =
    !c.devices.lights ||
    !c.devices.fridge ||
    !c.essential.includes('lights') ||
    !c.essential.includes('fridge')
  const invalid = !(c.backup && c.hybrid && c.isolated && c.connected && c.capacity > 0)
  const missing = frames.reduce((n, f) => n + f.essentialUnmet * 0.25, 0)
  const lost = frames.reduce((n, f) => n + f.unmet * 0.25, 0)
  const reason = invalid
    ? 'mode'
    : noCritical
      ? 'off'
      : !failure
        ? 'ok'
        : failure.soc <= (c.reserve * c.capacity) / 100 + 0.00001
          ? 'reserve'
          : 'power'
  return {
    ok: reason === 'ok',
    missing,
    lost,
    begin: frames[0].startSoc,
    end: frames.at(-1)!.soc,
    first: failure?.hour ?? 20,
    reason,
    duration: hours,
  }
}
export const terms: Record<string, string[]> = {
  pause: ['Reguła wstrzymała obwód', 'Rule paused circuit'],
  protected: ['Priorytet blokuje regułę', 'Priority overrides rule'],
  lights: ['Oświetlenie', 'Lighting'],
  fridge: ['Lodówka', 'Fridge'],
  heat: ['Pompa ciepła', 'Heat pump'],
  ac: ['Klimatyzacja', 'Air conditioner'],
  washer: ['Pralka', 'Washer'],
  oven: ['Piekarnik', 'Oven'],
  pc: ['Komputer', 'Computer'],
  ev: ['Ładowarka EV', 'EV charger'],
  sun: ['Słońce', 'Sunny'],
  cloud: ['Chmury', 'Partly cloudy'],
  overcast: ['Zachmurzenie', 'Overcast'],
  rain: ['Deszcz', 'Rain'],
  winter: ['Zima', 'Winter'],
  home: ['Dom', 'House'],
  cut: ['Przekrój', 'Cutaway'],
  roof: ['Dach PV', 'Solar roof'],
  battery: ['Magazyn', 'Battery'],
  wide: ['Okolica', 'District'],
  industry: ['Strefa przemysłowa', 'Industrial district'],
  xray: ['Instalacja', 'X-ray'],
  meter: ['Licznik', 'Meter'],
  grid: ['Sieć', 'Grid'],
  inverter: ['Falownik', 'Inverter'],
  ems: ['Sterownik', 'Controller'],
  loads: ['Odbiorniki', 'Appliances'],
  pv: ['Fotowoltaika', 'Solar array'],
  panel: ['Rozdzielnia', 'Switchboard'],
  clipped: ['Nadwyżka ponad moc falownika', 'Inverter clipping'],
  shade: ['Zacienienie modułów', 'Panel shade'],
  conflict: ['Konflikt reguł EMS', 'EMS conflict'],
  offline: ['Brak łączności z magazynem', 'Storage link down'],
  blocked: ['Brak trybu wyspowego', 'Island mode unavailable'],
  full: ['Pełny magazyn', 'Battery full'],
  reserve: ['Osiągnięto rezerwę', 'Reserve reached'],
  store: ['Ładowanie magazynu', 'Charging storage'],
  supply: ['Rozładowanie magazynu', 'Using storage'],
  export: ['Oddawanie do sieci', 'Export to grid'],
  curtail: ['Redukcja produkcji', 'Output limited'],
  shed: ['Ograniczenie odbiorników', 'Load shedding'],
  outage: ['Zanik sieci', 'Grid offline'],
  island: ['Praca wyspowa', 'Islanded'],
  unmet: ['Brak pokrycia obciążenia', 'Demand not met'],
}
export const why = {
  mode: [
    'Sprawdź falownik hybrydowy, moduł awaryjny i separację sieci.',
    'Check the hybrid inverter, backup and grid isolation.',
  ],
  off: [
    'Włącz oświetlenie i lodówkę. Oba obwody muszą być priorytetowe.',
    'Turn on lights and fridge. Both circuits need priority.',
  ],
  power: [
    'Sprawdź regułę rozładowania i limit mocy. Odłącz zbędne obwody.',
    'Check battery discharge and power limits. Disconnect optional loads.',
  ],
  reserve: [
    'Zabrakło energii ponad rezerwę. Zmniejsz obciążenie lub zwiększ zapas.',
    'The battery hit reserve. Reduce demand or increase storage.',
  ],
  ok: ['Chronione obwody przetrwały awarię.', 'Priority circuits stayed on.'],
}
export const translation = (en: boolean) => (pl: string, eng: string) => (en ? eng : pl)
export const name = (key: string, en: boolean) => terms[key]?.[+en] ?? key
export const clock = (h: number) =>
  String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0')
export const number = (v: number, n = 2) =>
  Number(v.toFixed(n)).toLocaleString('pl-PL', { maximumFractionDigits: n })
export const kw = (v: number) => number(v) + ' kW'
export const peak = (c: Config) => (c.panels.length * c.watt) / 1000
export function changes(c: Config, p: Partial<Config>): Config {
  return {
    ...c,
    ...p,
    panels: p.panels
      ? [...new Set(p.panels.filter((i) => i >= 0 && i < 18 && Number.isInteger(i)))]
      : c.panels,
  }
}
export function slots(c: Config, n: number) {
  n = Number.isFinite(n) ? Math.min(18, Math.max(0, Math.floor(n))) : 0
  const result = c.panels.slice(0, n)
  for (const i of [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 0, 6]) {
    if (result.length >= n) break
    if (!result.includes(i)) result.push(i)
  }
  return result
}
export const pointPower = (id: string, f: Frame) =>
  devices.includes(id as Device)
    ? f.served[id as Device]
    : ((
        {
          meter: f.grid,
          grid: f.grid,
          pv: f.pv,
          inverter: f.pv,
          battery: f.charge - f.discharge,
          loads: f.load - f.ev,
          ev: f.ev,
          ems: f.load,
          panel: f.load,
        } as Record<string, number>
      )[id] ?? 0)
export function sum(fs: Frame[], key: 'grid' | 'lost' | 'load' | 'pv' | 'ev' | 'cost' | 'unmet' | 'out') {
  return fs.reduce(
    (n, f) =>
      n +
      (key === 'cost'
        ? f.cost
        : key === 'lost'
          ? f.loss * 0.25
          : key === 'out'
            ? Math.max(-f.grid, 0) * 0.25
            : key === 'grid'
              ? Math.max(0, f.grid) * 0.25
              : f[key] * 0.25),
    0,
  )
}
