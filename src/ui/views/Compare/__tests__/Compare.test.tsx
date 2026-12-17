import { fireEvent, screen, within } from '@testing-library/react'

import { ELECTRICITY_PRICE_EUR_PER_KWH, GASOLINE_95_PRICE_EUR_PER_LITER } from '@/core/Vehicle/domain/Vehicle'
import { bz4xDTO, camryDTO, camryHybridDTO, priusPrimeDTO } from '@/test/fixtures'
import { mockFuelEconomyApi } from '@/test/utils/fuelEconomyApi'
import { render } from '@/test/utils/render'
import { TEXTS } from '@/ui/texts/texts'
import { EMPTY_VALUE, formatEuros } from '@/ui/utils/format'
import { Compare } from '../Compare'

const compare = (ids: string[]) => localStorage.setItem('comparedVehicles', JSON.stringify(ids))

describe('Compare', () => {
  it('asks to pick vehicles when there is nothing to compare', () => {
    render(<Compare />)

    expect(screen.getByText(TEXTS.compare.empty)).toBeInTheDocument()
  })

  it('shows the chosen vehicles side by side and highlights the best value of each row', async () => {
    mockFuelEconomyApi([camryDTO, bz4xDTO])
    compare(['47085', '47219'])

    render(<Compare />)

    expect(await screen.findByText('Toyota Camry')).toBeInTheDocument()
    const co2Row = screen.getByText(TEXTS.compare.co2).closest('tr')
    expect(within(co2Row!).getByText('0')).toHaveClass(/best/)
    expect(within(co2Row!).getByText('210')).not.toHaveClass(/best/)
  })

  it('shows the yearly energy cost in Spain in euros and highlights the cheapest', async () => {
    mockFuelEconomyApi([camryDTO, camryHybridDTO, { ...bz4xDTO, cityE: '0.0', highwayE: '0.0', combE: '0.0' }])
    compare(['47085', '47092', '47219'])

    render(<Compare />)

    expect(await screen.findByText('Toyota Camry')).toBeInTheDocument()
    const costRow = screen.getByText(TEXTS.compare.annualEnergyCost).closest('tr')
    const hybridCost = formatEuros(Math.round(4.5 * 120 * GASOLINE_95_PRICE_EUR_PER_LITER))
    const camryCost = formatEuros(Math.round(9 * 120 * GASOLINE_95_PRICE_EUR_PER_LITER))
    expect(within(costRow!).getByText(hybridCost)).toHaveClass(/best/)
    expect(within(costRow!).getByText(camryCost)).not.toHaveClass(/best/)
    expect(within(costRow!).getByText(EMPTY_VALUE)).not.toHaveClass(/best/)
  })

  it('highlights an electric vehicle cheaper than a gasoline one', async () => {
    mockFuelEconomyApi([camryDTO, bz4xDTO])
    compare(['47085', '47219'])

    render(<Compare />)

    expect(await screen.findByText('Toyota Camry')).toBeInTheDocument()
    const costRow = screen.getByText(TEXTS.compare.annualEnergyCost).closest('tr')
    const electricCost = formatEuros(Math.round(18.7 * 120 * ELECTRICITY_PRICE_EUR_PER_KWH))
    const camryCost = formatEuros(Math.round(9 * 120 * GASOLINE_95_PRICE_EUR_PER_LITER))
    expect(within(costRow!).getByText(electricCost)).toHaveClass(/best/)
    expect(within(costRow!).getByText(camryCost)).not.toHaveClass(/best/)
  })

  it('highlights a plug-in hybrid cheaper than a gasoline one', async () => {
    mockFuelEconomyApi([camryDTO, priusPrimeDTO])
    compare(['47085', '47501'])

    render(<Compare />)

    expect(await screen.findByText('Toyota Camry')).toBeInTheDocument()
    const costRow = screen.getByText(TEXTS.compare.annualEnergyCost).closest('tr')
    const plugInCost = formatEuros(
      Math.round(
        0.71 * 16.2 * 120 * ELECTRICITY_PRICE_EUR_PER_KWH + 0.29 * 4.5 * 120 * GASOLINE_95_PRICE_EUR_PER_LITER,
      ),
    )
    const camryCost = formatEuros(Math.round(9 * 120 * GASOLINE_95_PRICE_EUR_PER_LITER))
    expect(within(costRow!).getByText(plugInCost)).toHaveClass(/best/)
    expect(within(costRow!).getByText(camryCost)).not.toHaveClass(/best/)
  })

  it('no longer shows the yearly fuel cost in dollars', async () => {
    mockFuelEconomyApi([camryDTO, bz4xDTO])
    compare(['47085', '47219'])

    render(<Compare />)

    expect(await screen.findByText('Toyota Camry')).toBeInTheDocument()
    expect(screen.queryByText(/\$/)).not.toBeInTheDocument()
  })

  it('removes a vehicle from the comparison', async () => {
    mockFuelEconomyApi([camryDTO, bz4xDTO])
    compare(['47085', '47219'])
    render(<Compare />)
    await screen.findByText('Toyota Camry')

    fireEvent.click(screen.getAllByText(TEXTS.compare.remove)[0])

    expect(await screen.findByText('Toyota bZ4X Limited')).toBeInTheDocument()
    expect(screen.queryByText('Toyota Camry')).not.toBeInTheDocument()
  })
})
