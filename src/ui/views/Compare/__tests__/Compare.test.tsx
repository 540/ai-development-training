import { fireEvent, screen, within } from '@testing-library/react'

import { bz4xDTO, camryDTO } from '@/test/fixtures'
import { mockFuelEconomyApi } from '@/test/utils/fuelEconomyApi'
import { render } from '@/test/utils/render'
import { TEXTS } from '@/ui/texts/texts'
import { Compare } from '../Compare'

const CHEAPEST_PREFIX = new RegExp(`^${TEXTS.compare.cheapestInSpain('', '').split(':')[0]}:`)
const NOTE_PREFIX = new RegExp(`^${TEXTS.compare.energyCostInSpainNote('', '', '', '').split(' ')[0]} `)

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

  it('shows the yearly energy cost in Spain and names the cheapest vehicle', async () => {
    mockFuelEconomyApi([camryDTO, bz4xDTO])
    compare(['47085', '47219'])

    render(<Compare />)

    expect(await screen.findByText('Toyota Camry')).toBeInTheDocument()
    const costRow = screen.getByText(TEXTS.compare.energyCostInSpain).closest('tr')
    expect(within(costRow!).getByText('2160')).not.toHaveClass(/best/)
    expect(within(costRow!).getByText('561')).toHaveClass(/best/)
    expect(screen.getByText(TEXTS.compare.cheapestInSpain('2024 Toyota bZ4X Limited', '561'))).toBeInTheDocument()
    expect(screen.getByText(TEXTS.compare.energyCostInSpainNote('15.000', '1,60', '1,50', '0,20'))).toBeInTheDocument()
  })

  it('shows a dash for a vehicle without a cost in Spain and names no cheapest vehicle', async () => {
    const cngDTO = { ...camryDTO, id: '99999', model: 'Camry CNG', atvType: 'CNG', fuelType: 'CNG' }
    mockFuelEconomyApi([camryDTO, cngDTO])
    compare(['47085', '99999'])

    render(<Compare />)

    expect(await screen.findByText('Toyota Camry CNG')).toBeInTheDocument()
    const costRow = screen.getByText(TEXTS.compare.energyCostInSpain).closest('tr')
    expect(within(costRow!).getByText('—')).toBeInTheDocument()
    expect(within(costRow!).getByText('2160')).toBeInTheDocument()
    expect(screen.queryByText(CHEAPEST_PREFIX)).not.toBeInTheDocument()
    expect(screen.queryByText(NOTE_PREFIX)).not.toBeInTheDocument()
  })

  it('does not name a cheapest vehicle with a single vehicle', async () => {
    mockFuelEconomyApi([camryDTO])
    compare(['47085'])

    render(<Compare />)

    expect(await screen.findByText('Toyota Camry')).toBeInTheDocument()
    expect(screen.queryByText(CHEAPEST_PREFIX)).not.toBeInTheDocument()
    expect(screen.queryByText(NOTE_PREFIX)).not.toBeInTheDocument()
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
