import { Consumption, Vehicle } from './Vehicle'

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

/**
 * What the energy to drive 100 km costs in Spain, in euros rounded to cents,
 * using the combined consumption. Null when there is no price for the fuel
 * or the source gives no consumption.
 */
export const energyCostPer100Km = (vehicle: Vehicle): number | null => {
  switch (vehicle.fuel) {
    case 'gasoline':
    case 'hybrid':
      return combinedCost(vehicle.liters, ENERGY_PRICES.gasolineEurosPerLiter)
    case 'diesel':
      return combinedCost(vehicle.liters, ENERGY_PRICES.dieselEurosPerLiter)
    case 'electric':
      return combinedCost(vehicle.electricity, ENERGY_PRICES.electricityEurosPerKwh)
    case 'plugInHybrid':
    case 'flexFuel':
    case 'naturalGas':
    case 'bifuelNaturalGas':
    case 'bifuelLpg':
    case 'hydrogen':
      return null
  }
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
