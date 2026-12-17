import { bz4x, camry, priusPrime } from '@/test/fixtures'
import { annualEnergyCost } from '../annualEnergyCost'
import {
  DIESEL_PRICE_EUR_PER_LITER,
  ELECTRICITY_PRICE_EUR_PER_KWH,
  GASOLINE_95_PRICE_EUR_PER_LITER,
} from '../Vehicle'

describe('annualEnergyCost', () => {
  it('costs a gasoline vehicle with the price of gasoline 95', () => {
    expect(annualEnergyCost(camry)).toBeCloseTo(9 * 120 * GASOLINE_95_PRICE_EUR_PER_LITER)
  })

  it('costs a gasoline vehicle only with its fuel even when it reports electricity', () => {
    expect(annualEnergyCost({ ...camry, electricity: bz4x.electricity })).toBeCloseTo(
      9 * 120 * GASOLINE_95_PRICE_EUR_PER_LITER,
    )
  })

  it('costs a diesel vehicle with the price of diesel', () => {
    expect(annualEnergyCost({ ...camry, fuel: 'diesel' })).toBeCloseTo(9 * 120 * DIESEL_PRICE_EUR_PER_LITER)
  })

  it.each(['hybrid', 'flexFuel', 'bifuelNaturalGas', 'bifuelLpg'] as const)(
    'costs a %s vehicle as gasoline',
    (fuel) => {
      expect(annualEnergyCost({ ...camry, fuel })).toBeCloseTo(9 * 120 * GASOLINE_95_PRICE_EUR_PER_LITER)
    },
  )

  it('has no cost for natural gas', () => {
    expect(annualEnergyCost({ ...camry, fuel: 'naturalGas' })).toBeNull()
  })

  it('has no cost for hydrogen', () => {
    expect(annualEnergyCost({ ...camry, fuel: 'hydrogen' })).toBeNull()
  })

  it('costs an electric vehicle with the price of electricity', () => {
    const cost = annualEnergyCost(bz4x)

    expect(cost).toBeCloseTo(18.7 * 120 * ELECTRICITY_PRICE_EUR_PER_KWH)
    expect(cost).toBeCloseTo(601.39)
  })

  it('has no cost for an electric vehicle without electricity consumption', () => {
    expect(annualEnergyCost({ ...bz4x, electricity: null })).toBeNull()
  })

  it('splits the cost of a plug-in hybrid between electricity and gasoline with its utility factor', () => {
    const cost = annualEnergyCost(priusPrime)

    expect(cost).toBeCloseTo(
      0.71 * 16.2 * 120 * ELECTRICITY_PRICE_EUR_PER_KWH + 0.29 * 4.5 * 120 * GASOLINE_95_PRICE_EUR_PER_LITER,
    )
    expect(cost).toBeCloseTo(596.19)
  })

  it('costs a plug-in hybrid only with gasoline when its utility factor is 0', () => {
    expect(annualEnergyCost({ ...priusPrime, utilityFactor: 0 })).toBeCloseTo(
      4.5 * 120 * GASOLINE_95_PRICE_EUR_PER_LITER,
    )
  })

  it('costs a plug-in hybrid only with electricity when its utility factor is 1', () => {
    expect(annualEnergyCost({ ...priusPrime, utilityFactor: 1 })).toBeCloseTo(
      16.2 * 120 * ELECTRICITY_PRICE_EUR_PER_KWH,
    )
  })

  it('has no cost for a plug-in hybrid without electricity consumption', () => {
    expect(annualEnergyCost({ ...priusPrime, electricity: null })).toBeNull()
  })

  it('has no cost for a plug-in hybrid without fuel consumption', () => {
    expect(annualEnergyCost({ ...priusPrime, liters: null })).toBeNull()
  })

  it('has no cost when the source gives no fuel consumption', () => {
    expect(annualEnergyCost({ ...camry, liters: null })).toBeNull()
  })
})
