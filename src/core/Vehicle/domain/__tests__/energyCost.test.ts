import { bz4x, camry } from '@/test/fixtures'
import { FuelKind, Vehicle } from '../Vehicle'
import { canCompareCost, cheapestToRun, energyCostPer100Km } from '../energyCost'

const withLiters = (fuel: FuelKind, combined: number): Vehicle => ({
  ...camry,
  fuel,
  liters: { city: combined, highway: combined, combined },
})

const withKwh = (combined: number): Vehicle => ({
  ...bz4x,
  electricity: { city: combined, highway: combined, combined },
})

describe('energyCostPer100Km', () => {
  it('prices gasoline at 1,55 €/L', () => {
    expect(energyCostPer100Km(withLiters('gasoline', 6))).toBe(9.3)
  })

  it('prices diesel at 1,45 €/L', () => {
    expect(energyCostPer100Km(withLiters('diesel', 5))).toBe(7.25)
  })

  it('prices a hybrid as gasoline', () => {
    expect(energyCostPer100Km(withLiters('hybrid', 4))).toBe(6.2)
  })

  it('prices a plug-in hybrid with its gasoline consumption only', () => {
    expect(energyCostPer100Km({ ...withLiters('plugInHybrid', 2), electricity: bz4x.electricity })).toBe(3.1)
  })

  it('prices electricity at 0,20 €/kWh', () => {
    expect(energyCostPer100Km(withKwh(16))).toBe(3.2)
  })

  it('prices premium gasoline as regular gasoline', () => {
    expect(energyCostPer100Km({ ...withLiters('gasoline', 6), fuelType: 'Premium' })).toBe(9.3)
  })

  it('rounds the cost to cents', () => {
    expect(energyCostPer100Km(camry)).toBe(13.95)
    expect(energyCostPer100Km(bz4x)).toBe(3.74)
  })

  it.each<FuelKind>(['flexFuel', 'naturalGas', 'bifuelNaturalGas', 'bifuelLpg', 'hydrogen'])(
    'has no cost for %s',
    (fuel) => {
      expect(energyCostPer100Km({ ...withLiters(fuel, 6), electricity: camry.liters })).toBeNull()
    },
  )

  it.each<FuelKind>(['gasoline', 'hybrid', 'plugInHybrid', 'diesel'])('has no cost for %s without fuel consumption', (fuel) => {
    expect(energyCostPer100Km({ ...camry, fuel, liters: null, electricity: bz4x.electricity })).toBeNull()
  })

  it('has no cost for an electric vehicle without electricity consumption', () => {
    expect(energyCostPer100Km({ ...bz4x, electricity: null, liters: camry.liters })).toBeNull()
  })
})

describe('cheapestToRun', () => {
  const at = (id: string, combined: number): Vehicle => ({ ...withKwh(combined), id })

  it('picks the vehicle with the lowest cost', () => {
    const cheap = at('1', 16)
    expect(cheapestToRun([withLiters('gasoline', 6), cheap, withLiters('diesel', 5)])).toEqual([cheap])
  })

  it('ties the vehicles less than 0,05 € away from the cheapest', () => {
    const cheapest = at('1', 46.5)
    const close = at('2', 46.7)
    expect(cheapestToRun([close, cheapest])).toEqual([close, cheapest])
  })

  it('does not tie a vehicle exactly 0,05 € away', () => {
    const cheapest = at('1', 46.5)
    expect(cheapestToRun([cheapest, at('2', 46.75)])).toEqual([cheapest])
  })

  it('does not tie a vehicle more than 0,05 € away', () => {
    const cheapest = at('1', 46.5)
    expect(cheapestToRun([at('2', 46.8), cheapest])).toEqual([cheapest])
  })

  it('lets a plug-in hybrid compete for the cheapest', () => {
    const plugInHybrid = withLiters('plugInHybrid', 2)
    expect(cheapestToRun([withLiters('gasoline', 6), plugInHybrid])).toEqual([plugInHybrid])
  })

  it('never picks a vehicle without a cost', () => {
    const gasoline = withLiters('gasoline', 6)
    expect(cheapestToRun([withLiters('flexFuel', 1), gasoline])).toEqual([gasoline])
  })

  it('picks nobody when no vehicle has a cost', () => {
    expect(cheapestToRun([withLiters('hydrogen', 1)])).toEqual([])
  })
})

describe('canCompareCost', () => {
  it('compares two vehicles with a cost', () => {
    expect(canCompareCost([camry, bz4x])).toBe(true)
  })

  it('does not compare a single vehicle', () => {
    expect(canCompareCost([camry])).toBe(false)
  })

  it('does not compare when only one vehicle has a cost', () => {
    expect(canCompareCost([camry, withLiters('hydrogen', 1)])).toBe(false)
  })
})
