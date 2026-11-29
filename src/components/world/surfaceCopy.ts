import type { ActionPrompt, SurfaceNotice } from "./actionPrompt";
import type { WorldLocale } from "./content";
import { localeIndex } from "./discoveries";

const actions = {
  gridSelector: ["Przełącz rozdzielnię", "Switch the substation", "Перемкнути підстанцію"],
  crmRoute: ["Ustaw trasę zgłoszeń", "Set the ticket route", "Налаштувати маршрут заявок"],
  linePower: ["Przełącz zasilanie linii", "Toggle assembly power", "Перемкнути живлення лінії"],
  gateSwitch: ["Przełącz bramę hangaru", "Toggle the hangar gate", "Перемкнути ворота ангара"],
  garageDoor: ["Przełącz drzwi garażu", "Toggle the garage door", "Перемкнути двері гаража"],
  driveTrack: ["Usiądź za kierownicą", "Take the wheel", "Сісти за кермо"],
  prepGrill: ["Przygotuj zamówienie", "Prepare an order", "Приготувати замовлення"],
  prepServe: ["Podaj zamówienie", "Serve the order", "Подати замовлення"],
  cardIssue: ["Wydaj kartę miejską", "Issue a city pass", "Видати міську картку"],
  cardStamp: ["Odbierz pieczątkę", "Collect a stamp", "Отримати штамп"],
  walletApple: ["Pokaż podgląd Apple Wallet", "Show Apple Wallet demo", "Показати демо Apple Wallet"],
  walletGoogle: ["Pokaż podgląd Google Wallet", "Show Google Wallet demo", "Показати демо Google Wallet"],
  cardReward: ["Odbierz nagrodę", "Redeem reward", "Отримати винагороду"],
} as const satisfies Partial<Record<ActionPrompt, readonly string[]>>;

const notices: Record<SurfaceNotice, readonly [string, string, string]> = {
  gridWaiting: ["Połącz turbiny, panele i magazyn. Następnie włącz rozdzielnię.", "Connect wind, solar and storage, then switch on the substation.", "Під’єднайте турбіни, панелі й накопичувач, а потім увімкніть підстанцію."],
  gridOnline: ["Rozdzielnia zasila miasto.", "The substation is powering the city.", "Підстанція живить місто."],
  gridOffline: ["Rozdzielnia odłączona.", "Substation disconnected.", "Підстанцію від’єднано."],
  crmWaiting: ["Kieruj nowe zgłoszenia do obu zespołów.", "Route new tickets to both teams.", "Спрямуйте нові заявки до обох команд."],
  crmDelivered: ["Zgłoszenia dotarły do obu zespołów.", "Tickets reached both teams.", "Заявки надійшли до обох команд."],
  lineOnline: ["Linia montażowa uruchomiona.", "Assembly line running.", "Складальна лінія працює."],
  lineOffline: ["Linia montażowa zatrzymana.", "Assembly line stopped.", "Складальну лінію зупинено."],
  gateOpen: ["Brama hangaru otwarta.", "Hangar gate open.", "Ворота ангара відчинено."],
  gateClosed: ["Brama hangaru zamknięta.", "Hangar gate closed.", "Ворота ангара зачинено."],
  garageOpen: ["Drzwi garażu otwarte.", "Garage door open.", "Двері гаража відчинено."],
  garageClosed: ["Drzwi garażu zamknięte.", "Garage door closed.", "Двері гаража зачинено."],
  trackStarted: ["Samochód ruszył na tor.", "The car is out on the track.", "Автомобіль виїхав на трасу."],
  grillReady: ["Zamówienie gotowe do podania.", "Order ready to serve.", "Замовлення готове до подачі."],
  grillWaiting: ["Najpierw przygotuj zamówienie przy grillu.", "Prepare the order at the grill first.", "Спочатку приготуйте замовлення на грилі."],
  grillServed: ["Zamówienie podane przy ladzie.", "Order served at the counter.", "Замовлення подано біля стійки."],
  passNeeded: ["Odbierz kartę miejską przy terminalu na placu.", "Pick up a city pass at the plaza terminal.", "Отримайте міську картку в терміналі на площі."],
  twoStamps: ["Odbierz pieczątki w kafejce i na stacji.", "Collect a stamp at the café and at the station.", "Отримайте по штампу в кав’ярні та на станції."],
  appleDemo: ["Symulacja Apple Wallet · karta z aktualnymi pieczątkami.", "Apple Wallet demo · pass updated with your stamps.", "Демо Apple Wallet · картку оновлено вашими штампами."],
  googleDemo: ["Symulacja Google Wallet · karta z aktualnymi pieczątkami.", "Google Wallet demo · pass updated with your stamps.", "Демо Google Wallet · картку оновлено вашими штампами."],
  loyaltyComplete: ["Nagroda odebrana. Pieczątki zostały w dzienniku.", "Reward redeemed. Your stamps are saved in the journal.", "Нагороду отримано. Штампи збережено в журналі."],
};

export function surfaceCopy(locale: WorldLocale) {
  return Object.fromEntries(Object.entries(actions).map(([key, words]) => [key, words[localeIndex[locale]]])) as Record<keyof typeof actions, string>;
}

export function surfaceNoticeCopy(notice: SurfaceNotice, locale: WorldLocale) {
  return notices[notice][localeIndex[locale]];
}
