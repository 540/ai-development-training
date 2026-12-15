import { formatConsumption, formatEuros, formatNumber, formatUsd } from '../format'

describe('format', () => {
  it('writes decimals with a comma', () => {
    expect(formatNumber(0.71)).toBe('0,71')
  })

  it('writes a consumption with one decimal', () => {
    expect(formatConsumption(9)).toBe('9,0')
    expect(formatConsumption(13.84)).toBe('13,8')
  })

  it('writes a dash when there is no consumption', () => {
    expect(formatConsumption(null)).toBe('—')
  })

  it('writes dollars with the symbol after the figure', () => {
    expect(formatUsd(950)).toBe('950 $')
  })

  it('writes euros with two decimals', () => {
    expect(formatEuros(9.3)).toBe('9,30')
    expect(formatEuros(13.95)).toBe('13,95')
  })
})
