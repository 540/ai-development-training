import { bz4x, camry } from '@/test/fixtures'
import { annualEnergyCost } from '../annualEnergyCost'
import { DIESEL_PRICE_EUR_PER_LITER, GASOLINE_95_PRICE_EUR_PER_LITER } from '../Vehicle'

describe('annualEnergyCost', () => {
  it('costs a gasoline vehicle with the price of gasoline 95', () => {
    expect(annualEnergyCost(camry)).toBeCloseTo(9 * 120 * GASOLINE_95_PRICE_EUR_PER_LITER)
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

  it('has no cost yet for an electric vehicle', () => {
    expect(annualEnergyCost(bz4x)).toBeNull()
  })

  it('has no cost yet for a plug-in hybrid', () => {
    expect(annualEnergyCost({ ...camry, fuel: 'plugInHybrid' })).toBeNull()
  })

  it('has no cost when the source gives no fuel consumption', () => {
    expect(annualEnergyCost({ ...camry, liters: null })).toBeNull()
  })
})
