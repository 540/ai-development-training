import { Consumption, FuelKind, Vehicle } from './Vehicle'

/**
 * Average energy prices in Spain, December 2026. The source does not give them:
 * they are a business assumption. Premium gasoline uses the price of regular
 * (95) gasoline, which needs no special case because its fuel kind is gasoline.
 */
export const ENERGY_PRICES = {
  gasolineEurosPerLiter: 1.55,
  dieselEurosPerLiter: 1.45,
  electricityEurosPerKwh: 0.2,
}

/** Vehicles whose energy cost differs from the cheapest by less than this are tied with it */
export const CHEAPEST_MARGIN_EUROS = 0.05

const CENTS_PER_EURO = 100

const combinedCost = (consumption: Consumption | null, price: number): number | null =>
  consumption === null ? null : Math.round(consumption.combined * price * CENTS_PER_EURO) / CENTS_PER_EURO

interface PricedEnergy {
  consumption: (vehicle: Vehicle) => Consumption | null
  price: number
}

/**
 * Which consumption each priced fuel kind uses and what its energy costs.
 * A plug-in hybrid uses only its combined gasoline consumption (`comb08`, with
 * the battery depleted): its electric part is not counted.
 */
const PRICED_ENERGY: Partial<Record<FuelKind, PricedEnergy>> = {
  gasoline: { consumption: (vehicle) => vehicle.liters, price: ENERGY_PRICES.gasolineEurosPerLiter },
  hybrid: { consumption: (vehicle) => vehicle.liters, price: ENERGY_PRICES.gasolineEurosPerLiter },
  plugInHybrid: { consumption: (vehicle) => vehicle.liters, price: ENERGY_PRICES.gasolineEurosPerLiter },
  diesel: { consumption: (vehicle) => vehicle.liters, price: ENERGY_PRICES.dieselEurosPerLiter },
  electric: { consumption: (vehicle) => vehicle.electricity, price: ENERGY_PRICES.electricityEurosPerKwh },
}

/**
 * What the energy to drive 100 km costs in Spain, in euros rounded to cents,
 * using the combined consumption (only the gasoline one for a plug-in
 * hybrid). Null when there is no price for the fuel
 * or the source gives no consumption.
 */
export const energyCostPer100Km = (vehicle: Vehicle): number | null => {
  const energy = PRICED_ENERGY[vehicle.fuel]
  return energy === undefined ? null : combinedCost(energy.consumption(vehicle), energy.price)
}

/**
 * The vehicles that are cheapest to run: the one with the lowest energy cost
 * and every other one within the tie margin. Vehicles without a cost never win.
 */
export const cheapestToRun = (vehicles: Vehicle[]): Vehicle[] => {
  const priced = vehicles.flatMap((vehicle) => {
    const cost = energyCostPer100Km(vehicle)
    return cost === null ? [] : [{ vehicle, cost }]
  })
  const lowest = Math.min(...priced.map(({ cost }) => cost))
  const marginCents = Math.round(CHEAPEST_MARGIN_EUROS * CENTS_PER_EURO)
  return priced
    .filter(({ cost }) => Math.round((cost - lowest) * CENTS_PER_EURO) < marginCents)
    .map(({ vehicle }) => vehicle)
}

/** At least two vehicles have an energy cost, so there is something to compare */
export const canCompareCost = (vehicles: Vehicle[]): boolean =>
  vehicles.filter((vehicle) => energyCostPer100Km(vehicle) !== null).length >= 2
