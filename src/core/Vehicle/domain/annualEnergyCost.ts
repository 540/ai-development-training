import {
  DIESEL_PRICE_EUR_PER_LITER,
  FuelKind,
  GASOLINE_95_PRICE_EUR_PER_LITER,
  KILOMETERS_PER_YEAR,
  Vehicle,
} from './Vehicle'

/** Price per liter of the fuel each kind is costed with; kinds missing here have no cost yet */
const FUEL_PRICE_EUR_PER_LITER: Partial<Record<FuelKind, number>> = {
  gasoline: GASOLINE_95_PRICE_EUR_PER_LITER,
  hybrid: GASOLINE_95_PRICE_EUR_PER_LITER,
  flexFuel: GASOLINE_95_PRICE_EUR_PER_LITER,
  bifuelNaturalGas: GASOLINE_95_PRICE_EUR_PER_LITER,
  bifuelLpg: GASOLINE_95_PRICE_EUR_PER_LITER,
  diesel: DIESEL_PRICE_EUR_PER_LITER,
}

/** Yearly energy cost in Spain, in euros; null when it cannot be worked out */
export const annualEnergyCost = (vehicle: Vehicle): number | null => {
  const price = FUEL_PRICE_EUR_PER_LITER[vehicle.fuel]
  if (price === undefined || !vehicle.liters) return null
  return vehicle.liters.combined * (KILOMETERS_PER_YEAR / 100) * price
}
