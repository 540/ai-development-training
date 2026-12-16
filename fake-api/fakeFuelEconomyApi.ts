import type { Connect, Plugin } from 'vite'

import { CATALOG, CatalogEntry } from './catalog'

/**
 * A fake of the fueleconomy.gov REST API (https://www.fueleconomy.gov/ws/rest) served by the Vite dev server,
 * for when the real one is down. It answers the same routes with the same JSON shape:
 *
 *   /vehicle/menu/year
 *   /vehicle/menu/make?year=
 *   /vehicle/menu/model?year=&make=
 *   /vehicle/menu/options?year=&make=&model=
 *   /vehicle/:id
 *
 * The app uses it when VITE_FUEL_ECONOMY_API_URL points at FAKE_FUEL_ECONOMY_API_PATH (see .env.development).
 */
export const FAKE_FUEL_ECONOMY_API_PATH = '/fake-api'

const FIRST_YEAR = 1995
const LAST_YEAR = 2026
/** Delay of every answer, so loading states still show */
const LATENCY_MS = 150
/** Ids are the model year followed by the catalog index: 2024005 is the sixth entry in 2024 */
const ID_YEAR_FACTOR = 1000

const MILES_PER_YEAR = 15_000
const DOLLARS_PER_GALLON = { regular: 3.3, premium: 4.1, diesel: 3.8, hydrogen: 36 }
const DOLLARS_PER_KWH = 0.16
const KWH_PER_GALLON_EQUIVALENT = 33.7
const CO2_GRAMS_PER_GALLON = { gasoline: 8887, diesel: 10_180 }
/** Yearly fuel cost of the average new car, the reference for youSaveSpend */
const AVERAGE_YEARLY_FUEL_COST = 2600

interface MenuItem {
  text: string
  value: string
}

// --- Menus -------------------------------------------------------------------------------------------------

/** Like the real API: null when empty, a single object when there is one entry, a list otherwise */
const toMenu = (items: MenuItem[]) => {
  if (items.length === 0) return null
  return { menuItem: items.length === 1 ? items[0] : items }
}

const unique = (values: string[]) => values.filter((value, index) => values.indexOf(value) === index)

const isSoldIn = (entry: CatalogEntry, year: number) => year >= entry.from && year <= (entry.to ?? LAST_YEAR)

const entriesOf = (year: number) => CATALOG.map((entry, index) => ({ entry, index })).filter(({ entry }) => isSoldIn(entry, year))

const yearsMenu = () => {
  const years: string[] = []
  for (let year = LAST_YEAR; year >= FIRST_YEAR; year--) years.push(String(year))
  return toMenu(years.map((year) => ({ text: year, value: year })))
}

const makesMenu = (year: number) =>
  toMenu(unique(entriesOf(year).map(({ entry }) => entry.make)).sort().map((make) => ({ text: make, value: make })))

const modelsMenu = (year: number, make: string) =>
  toMenu(
    unique(entriesOf(year).filter(({ entry }) => entry.make === make).map(({ entry }) => entry.model))
      .sort()
      .map((model) => ({ text: model, value: model })),
  )

const POWERTRAIN_LABEL: Partial<Record<CatalogEntry['powertrain'], string>> = {
  hybrid: 'Hybrid',
  plugInHybrid: 'Plug-in Hybrid',
  diesel: 'Turbo',
}

/** Like the real version text: "Auto (S8), 4 cyl, 2.5 L" */
const versionText = (entry: CatalogEntry) =>
  [
    entry.trany.replace('Automatic', 'Auto').replace('Manual', 'Man'),
    entry.cylinders ? `${entry.cylinders} cyl` : '',
    entry.displ ? `${entry.displ.toFixed(1)} L` : '',
    POWERTRAIN_LABEL[entry.powertrain] ?? '',
  ]
    .filter(Boolean)
    .join(', ')

const optionsMenu = (year: number, make: string, model: string) =>
  toMenu(
    entriesOf(year)
      .filter(({ entry }) => entry.make === make && entry.model === model)
      .map(({ entry, index }) => ({ text: versionText(entry), value: String(year * ID_YEAR_FACTOR + index) })),
  )

// --- Vehicle -----------------------------------------------------------------------------------------------

const ATV_TYPE: Record<CatalogEntry['powertrain'], string> = {
  gasoline: '',
  diesel: 'Diesel',
  hybrid: 'Hybrid',
  plugInHybrid: 'Plug-in Hybrid',
  electric: 'EV',
  hydrogen: 'FCV',
}

const fuelTypeOf = (entry: CatalogEntry) => {
  const gas = entry.premium ? 'Premium' : 'Regular'
  if (entry.powertrain === 'diesel') return 'Diesel'
  if (entry.powertrain === 'electric') return 'Electricity'
  if (entry.powertrain === 'hydrogen') return 'Hydrogen'
  if (entry.powertrain === 'plugInHybrid') return `${gas} Gas and Electricity`
  return gas
}

/** Share of miles driven on electricity by a plug-in hybrid, from its electric range */
const utilityFactorOf = (entry: CatalogEntry) =>
  entry.powertrain === 'plugInHybrid' ? 1 - Math.exp(-(entry.electricRange ?? 0) / 36) : 0

const co2GramsPerMileOf = (entry: CatalogEntry) => {
  const combinedMpg = entry.mpg[2]
  if (entry.powertrain === 'electric' || entry.powertrain === 'hydrogen') return 0
  if (entry.powertrain === 'diesel') return CO2_GRAMS_PER_GALLON.diesel / combinedMpg
  return ((1 - utilityFactorOf(entry)) * CO2_GRAMS_PER_GALLON.gasoline) / combinedMpg
}

const yearlyFuelCostOf = (entry: CatalogEntry) => {
  const combinedMpg = entry.mpg[2]
  const electricCost = ((entry.kwh?.[2] ?? 0) / 100) * MILES_PER_YEAR * DOLLARS_PER_KWH
  const gasPrice = entry.premium ? DOLLARS_PER_GALLON.premium : DOLLARS_PER_GALLON.regular
  const gasCost = (MILES_PER_YEAR / combinedMpg) * gasPrice
  const costs: Record<CatalogEntry['powertrain'], number> = {
    gasoline: gasCost,
    hybrid: gasCost,
    diesel: (MILES_PER_YEAR / combinedMpg) * DOLLARS_PER_GALLON.diesel,
    electric: electricCost,
    hydrogen: (MILES_PER_YEAR / combinedMpg) * DOLLARS_PER_GALLON.hydrogen,
    plugInHybrid: utilityFactorOf(entry) * electricCost + (1 - utilityFactorOf(entry)) * gasCost,
  }
  return Math.round(costs[entry.powertrain] / 50) * 50
}

/** 1 to 10: how many thresholds the value passes */
const scoreOf = (value: number, thresholds: number[]) => 1 + thresholds.filter((threshold) => value >= threshold).length

const FUEL_ECONOMY_THRESHOLDS = [15, 18, 21, 24, 27, 31, 35, 40, 45]
const GHG_THRESHOLDS = [-500, -430, -370, -320, -280, -240, -200, -160, -110]

const decimal = (value: number) => value.toFixed(1)

const buildVehicle = (entry: CatalogEntry, year: number, index: number) => {
  const [city, highway, combined] = entry.mpg
  const [cityKwh, highwayKwh, combinedKwh] = entry.kwh ?? [0, 0, 0]
  const isPlugInHybrid = entry.powertrain === 'plugInHybrid'
  const electricMpge = (kwh: number) => (isPlugInHybrid ? String(Math.round((KWH_PER_GALLON_EQUIVALENT * 100) / kwh)) : '0')
  const co2 = co2GramsPerMileOf(entry)
  const fuelCost = yearlyFuelCostOf(entry)

  return {
    id: String(year * ID_YEAR_FACTOR + index),
    year: String(year),
    make: entry.make,
    model: entry.model,
    baseModel: entry.model.split(' ')[0],
    atvType: ATV_TYPE[entry.powertrain],
    fuelType: fuelTypeOf(entry),
    VClass: entry.vClass,
    drive: entry.drive,
    trany: entry.trany,
    cylinders: entry.cylinders ? String(entry.cylinders) : '',
    displ: entry.displ ? entry.displ.toFixed(1) : '',
    evMotor: entry.evMotor ?? '',
    city08: String(city),
    highway08: String(highway),
    comb08: String(combined),
    cityA08: electricMpge(cityKwh),
    highwayA08: electricMpge(highwayKwh),
    combA08: electricMpge(combinedKwh),
    cityE: decimal(cityKwh),
    highwayE: decimal(highwayKwh),
    combE: decimal(combinedKwh),
    co2TailpipeGpm: decimal(co2),
    fuelCost08: String(fuelCost),
    range: String(entry.range ?? 0),
    rangeA: isPlugInHybrid ? String(entry.electricRange ?? 0) : '',
    combinedUF: utilityFactorOf(entry).toFixed(3),
    feScore: String(scoreOf(combined, FUEL_ECONOMY_THRESHOLDS)),
    ghgScore: String(scoreOf(-co2, GHG_THRESHOLDS)),
    youSaveSpend: String(Math.round(((AVERAGE_YEARLY_FUEL_COST - fuelCost) * 5) / 250) * 250),
  }
}

const vehicleById = (id: number) => {
  const year = Math.floor(id / ID_YEAR_FACTOR)
  const index = id % ID_YEAR_FACTOR
  const entry = CATALOG[index]
  return entry && isSoldIn(entry, year) ? buildVehicle(entry, year, index) : undefined
}

// --- Routes ------------------------------------------------------------------------------------------------

type Answer = { status: number; body: unknown }

const route = (url: URL): Answer => {
  const year = Number(url.searchParams.get('year'))
  const make = url.searchParams.get('make') ?? ''
  const model = url.searchParams.get('model') ?? ''
  const ok = (body: unknown): Answer => ({ status: 200, body })

  switch (url.pathname) {
    case '/vehicle/menu/year':
      return ok(yearsMenu())
    case '/vehicle/menu/make':
      return ok(makesMenu(year))
    case '/vehicle/menu/model':
      return ok(modelsMenu(year, make))
    case '/vehicle/menu/options':
      return ok(optionsMenu(year, make, model))
  }

  const byId = url.pathname.match(/^\/vehicle\/(\d+)$/)
  const vehicle = byId ? vehicleById(Number(byId[1])) : undefined
  return vehicle ? ok(vehicle) : { status: 404, body: { error: `Not found: ${url.pathname}` } }
}

const handler: Connect.NextHandleFunction = (request, response) => {
  // Without @types/node the request type does not show url, which Node always sets
  const { url } = request as { url?: string }
  const { status, body } = route(new URL(url ?? '/', 'http://localhost'))
  setTimeout(() => {
    response.statusCode = status
    response.setHeader('Content-Type', 'application/json')
    response.end(JSON.stringify(body))
  }, LATENCY_MS)
}

export const fakeFuelEconomyApi = (): Plugin => ({
  name: 'fake-fuel-economy-api',
  configureServer: (server) => {
    server.middlewares.use(FAKE_FUEL_ECONOMY_API_PATH, handler)
  },
  configurePreviewServer: (server) => {
    server.middlewares.use(FAKE_FUEL_ECONOMY_API_PATH, handler)
  },
})
