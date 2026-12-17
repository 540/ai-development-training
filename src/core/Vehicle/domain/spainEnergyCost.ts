import { FuelKind, Vehicle } from './Vehicle'

/** Business assumption: kilometers a car drives in a year, close to the Spanish average */
export const ANNUAL_KILOMETERS = 15000
/** Business assumption: price of a liter of 95 gasoline in Spain, in euros (recent average, rounded) */
export const GASOLINE_PRICE_EUR_PER_LITER = 1.6
/** Business assumption: price of a liter of diesel in Spain, in euros (recent average, rounded) */
export const DIESEL_PRICE_EUR_PER_LITER = 1.5
/** Business assumption: price of a kWh charging at home on a domestic tariff in Spain, in euros */
export const ELECTRICITY_PRICE_EUR_PER_KWH = 0.2

/**
 * Price of the liters each fuel kind burns. Hybrids, flex fuel and bifuel vehicles are
 * measured on gasoline. Natural gas and hydrogen have no price in Spain, so they get no cost;
 * electric vehicles burn no liters.
 */
const PRICE_PER_LITER: Record<FuelKind, number | null> = {
  gasoline: GASOLINE_PRICE_EUR_PER_LITER,
  diesel: DIESEL_PRICE_EUR_PER_LITER,
  hybrid: GASOLINE_PRICE_EUR_PER_LITER,
  plugInHybrid: GASOLINE_PRICE_EUR_PER_LITER,
  electric: null,
  flexFuel: GASOLINE_PRICE_EUR_PER_LITER,
  naturalGas: null,
  bifuelNaturalGas: GASOLINE_PRICE_EUR_PER_LITER,
  bifuelLpg: GASOLINE_PRICE_EUR_PER_LITER,
  hydrogen: null,
}

/** Cost of 100 km, mixing fuel and electricity by the utility factor when the vehicle uses both */
const costPer100Km = (fuelCost: number | null, electricCost: number | null, utilityFactor: number): number | null =>
  fuelCost !== null && electricCost !== null
    ? utilityFactor * electricCost + (1 - utilityFactor) * fuelCost
    : (fuelCost ?? electricCost)

/**
 * Yearly energy cost of a vehicle in Spain, in whole euros, from its combined consumption.
 * A plug-in hybrid splits its kilometers between electricity and fuel by its utility factor.
 * Null when the source gives no consumption or the fuel has no price in Spain (natural gas, hydrogen).
 */
export const annualEnergyCostEur = ({ fuel, liters, electricity, utilityFactor }: Vehicle): number | null => {
  const literPrice = PRICE_PER_LITER[fuel]
  if (literPrice === null && fuel !== 'electric') {
    return null
  }
  const fuelCost = liters && literPrice !== null ? liters.combined * literPrice : null
  const electricCost = electricity ? electricity.combined * ELECTRICITY_PRICE_EUR_PER_KWH : null
  const cost = costPer100Km(fuelCost, electricCost, utilityFactor)
  return cost === null ? null : Math.round((cost * ANNUAL_KILOMETERS) / 100)
}

export interface CheapestVehicle {
  vehicle: Vehicle
  cost: number
}

/**
 * The vehicle with the lowest yearly energy cost in Spain. Vehicles with an unknown cost are left out,
 * and there is none unless at least two can be compared. On a tie, the first one wins.
 */
export const cheapestInSpain = (vehicles: Vehicle[]): CheapestVehicle | null => {
  const costs = vehicles.flatMap((vehicle) => {
    const cost = annualEnergyCostEur(vehicle)
    return cost === null ? [] : [{ vehicle, cost }]
  })
  if (costs.length < 2) {
    return null
  }
  return costs.reduce((cheapest, candidate) => (candidate.cost < cheapest.cost ? candidate : cheapest))
}
