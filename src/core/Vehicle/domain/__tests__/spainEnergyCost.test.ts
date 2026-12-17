import { bz4x, camry, priusPrime } from '@/test/fixtures'
import {
  ANNUAL_KILOMETERS,
  annualEnergyCostEur,
  cheapestInSpain,
  DIESEL_PRICE_EUR_PER_LITER,
  ELECTRICITY_PRICE_EUR_PER_KWH,
  GASOLINE_PRICE_EUR_PER_LITER,
} from '../spainEnergyCost'

const unknownCost = { ...bz4x, id: 'unknown', liters: null, electricity: null }

describe('spain energy cost assumptions', () => {
  it('drives 15000 km a year at 1.60 €/L of gasoline, 1.50 €/L of diesel and 0.20 €/kWh', () => {
    expect(ANNUAL_KILOMETERS).toBe(15000)
    expect(GASOLINE_PRICE_EUR_PER_LITER).toBe(1.6)
    expect(DIESEL_PRICE_EUR_PER_LITER).toBe(1.5)
    expect(ELECTRICITY_PRICE_EUR_PER_KWH).toBe(0.2)
  })
})

describe('annualEnergyCostEur', () => {
  it('prices a gasoline vehicle by its combined liters', () => {
    expect(annualEnergyCostEur(camry)).toBe(2160)
  })

  it('prices an electric vehicle by its combined kWh', () => {
    expect(annualEnergyCostEur(bz4x)).toBe(561)
  })

  it('splits a plug-in hybrid between electricity and gasoline by its utility factor, rounded', () => {
    expect(annualEnergyCostEur(priusPrime)).toBe(658)
  })

  it('rounds to the nearest euro', () => {
    expect(annualEnergyCostEur({ ...priusPrime, utilityFactor: 0.66 })).toBe(688)
  })

  it('prices diesel at its own price', () => {
    expect(annualEnergyCostEur({ ...camry, fuel: 'diesel' })).toBe(2025)
  })

  it('prices a hybrid at the gasoline price', () => {
    expect(annualEnergyCostEur({ ...camry, fuel: 'hybrid' })).toBe(2160)
  })

  it('ignores the utility factor when the vehicle does not plug in', () => {
    expect(annualEnergyCostEur({ ...camry, utilityFactor: 0.5 })).toBe(2160)
  })

  it('is unknown when the source gives no consumption', () => {
    expect(annualEnergyCostEur({ ...camry, liters: null, electricity: null })).toBeNull()
  })

  it('is unknown for natural gas, which has no price in Spain', () => {
    expect(annualEnergyCostEur({ ...camry, fuel: 'naturalGas' })).toBeNull()
  })

  it('is unknown for hydrogen', () => {
    expect(annualEnergyCostEur({ ...camry, fuel: 'hydrogen' })).toBeNull()
    expect(annualEnergyCostEur({ ...camry, fuel: 'hydrogen', liters: null })).toBeNull()
  })

  it('is unknown for hydrogen even when the source gives an electricity consumption', () => {
    expect(annualEnergyCostEur({ ...bz4x, fuel: 'hydrogen', liters: null })).toBeNull()
  })

  it('prices an electric vehicle only by electricity even if the source gives liters', () => {
    expect(annualEnergyCostEur({ ...bz4x, liters: camry.liters })).toBe(561)
  })

  it('is unknown when the fuel has no price even if the vehicle also plugs in', () => {
    expect(annualEnergyCostEur({ ...priusPrime, fuel: 'naturalGas' })).toBeNull()
  })
})

describe('cheapestInSpain', () => {
  it('picks the vehicle with the lowest yearly cost', () => {
    expect(cheapestInSpain([camry, bz4x])).toEqual({ vehicle: bz4x, cost: 561 })
    expect(cheapestInSpain([camry, priusPrime, bz4x])).toEqual({ vehicle: bz4x, cost: 561 })
  })

  it('does not depend on the order', () => {
    expect(cheapestInSpain([bz4x, camry])).toEqual({ vehicle: bz4x, cost: 561 })
    expect(cheapestInSpain([priusPrime, camry])).toEqual({ vehicle: priusPrime, cost: 658 })
  })

  it('has none with a single vehicle', () => {
    expect(cheapestInSpain([camry])).toBeNull()
  })

  it('has none when fewer than two vehicles have a known cost', () => {
    expect(cheapestInSpain([camry, unknownCost])).toBeNull()
  })

  it('leaves out vehicles with an unknown cost', () => {
    expect(cheapestInSpain([camry, unknownCost, priusPrime])).toEqual({ vehicle: priusPrime, cost: 658 })
  })

  it('names the first vehicle on a tie', () => {
    expect(cheapestInSpain([bz4x, { ...bz4x, id: 'other' }])).toEqual({ vehicle: bz4x, cost: 561 })
  })
})
