import {
  Consumption,
  DIESEL_PRICE_EUR_PER_LITER,
  ELECTRICITY_PRICE_EUR_PER_KWH,
  FuelKind,
  GASOLINE_95_PRICE_EUR_PER_LITER,
  KILOMETERS_PER_YEAR,
  Vehicle,
} from './Vehicle'

/** Price per liter of the fuel each kind is costed with; kinds missing here are costed elsewhere or have no cost */
const FUEL_PRICE_EUR_PER_LITER: Partial<Record<FuelKind, number>> = {
  gasoline: GASOLINE_95_PRICE_EUR_PER_LITER,
  hybrid: GASOLINE_95_PRICE_EUR_PER_LITER,
  flexFuel: GASOLINE_95_PRICE_EUR_PER_LITER,
  bifuelNaturalGas: GASOLINE_95_PRICE_EUR_PER_LITER,
  bifuelLpg: GASOLINE_95_PRICE_EUR_PER_LITER,
  diesel: DIESEL_PRICE_EUR_PER_LITER,
}

const yearlyCost = (consumption: Consumption | null, price: number): number | null =>
  consumption ? consumption.combined * (KILOMETERS_PER_YEAR / 100) * price : null

/** Yearly energy cost in Spain, in euros; null when it cannot be worked out */
export const annualEnergyCost = (vehicle: Vehicle): number | null => {
  const electric = yearlyCost(vehicle.electricity, ELECTRICITY_PRICE_EUR_PER_KWH)
  if (vehicle.fuel === 'electric') return electric
  if (vehicle.fuel === 'plugInHybrid') {
    const gasoline = yearlyCost(vehicle.liters, GASOLINE_95_PRICE_EUR_PER_LITER)
    if (electric === null || gasoline === null) return null
    return vehicle.utilityFactor * electric + (1 - vehicle.utilityFactor) * gasoline
  }
  const price = FUEL_PRICE_EUR_PER_LITER[vehicle.fuel]
  return price === undefined ? null : yearlyCost(vehicle.liters, price)
}
