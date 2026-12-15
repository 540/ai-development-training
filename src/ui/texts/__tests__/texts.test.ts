import { TEXTS } from '@/ui/texts/texts'

describe('compare cheapest sentence', () => {
  it('names a single winner', () => {
    expect(TEXTS.compare.cheapestOne('Toyota bZ4X Limited')).toBe(
      'El más barato de usar en España es Toyota bZ4X Limited',
    )
  })

  it('joins two tied names with «y»', () => {
    expect(TEXTS.compare.cheapestTie(['Toyota Camry', 'Toyota Camry LE'])).toBe(
      'Empatan como más baratos de usar: Toyota Camry y Toyota Camry LE',
    )
  })

  it('joins three tied names with a comma and «y»', () => {
    expect(TEXTS.compare.cheapestTie(['Toyota Camry', 'Toyota Camry LE', 'Toyota Camry XSE'])).toBe(
      'Empatan como más baratos de usar: Toyota Camry, Toyota Camry LE y Toyota Camry XSE',
    )
  })
})
