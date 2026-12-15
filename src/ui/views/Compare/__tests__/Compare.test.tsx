import { fireEvent, screen, within } from '@testing-library/react'

import { bz4xDTO, camryDTO, priusPrimeDTO } from '@/test/fixtures'
import { mockFuelEconomyApi } from '@/test/utils/fuelEconomyApi'
import { render } from '@/test/utils/render'
import { TEXTS } from '@/ui/texts/texts'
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

  it('shows the energy cost of each vehicle and highlights the cheapest', async () => {
    mockFuelEconomyApi([camryDTO, bz4xDTO])
    compare(['47085', '47219'])

    render(<Compare />)

    await screen.findByText('Toyota Camry')
    const energyCostRow = screen.getByText(TEXTS.compare.energyCost).closest('tr')
    expect(within(energyCostRow!).getByText(TEXTS.compare.energyCostValue('3,74'))).toHaveClass(/best/)
    expect(within(energyCostRow!).getByText(TEXTS.compare.energyCostValue('13,95'))).not.toHaveClass(/best/)
    expect(screen.getByText(TEXTS.compare.energyCostNote('1,55', '1,45', '0,20'))).toBeInTheDocument()
    expect(screen.queryByText(new RegExp(TEXTS.details.annualFuelCost))).not.toBeInTheDocument()
    expect(screen.queryByText(TEXTS.compare.plugInHybridNote)).not.toBeInTheDocument()
  })

  it('prices a plug-in hybrid with an asterisk and highlights it when it is the cheapest', async () => {
    mockFuelEconomyApi([camryDTO, priusPrimeDTO])
    compare(['47085', '47501'])

    render(<Compare />)

    await screen.findByText('Toyota Camry')
    const energyCostRow = screen.getByText(TEXTS.compare.energyCost).closest('tr')
    expect(within(energyCostRow!).getByText('6,98 €/100 km*')).toHaveClass(/best/)
    expect(within(energyCostRow!).getByText(TEXTS.compare.energyCostValue('13,95'))).not.toHaveClass(/best/)
    expect(screen.getByText(TEXTS.compare.plugInHybridNote)).toBeInTheDocument()
  })

  it('does not highlight a plug-in hybrid when an electric vehicle is cheaper', async () => {
    mockFuelEconomyApi([priusPrimeDTO, bz4xDTO])
    compare(['47501', '47219'])

    render(<Compare />)

    await screen.findByText('Toyota bZ4X Limited')
    const energyCostRow = screen.getByText(TEXTS.compare.energyCost).closest('tr')
    const plugInHybridCost = TEXTS.compare.energyCostValue('6,98') + TEXTS.compare.plugInHybridMark
    expect(within(energyCostRow!).getByText(TEXTS.compare.energyCostValue('3,74'))).toHaveClass(/best/)
    expect(within(energyCostRow!).getByText(plugInHybridCost)).not.toHaveClass(/best/)
  })

  it('shows no data without an asterisk for a plug-in hybrid without fuel consumption', async () => {
    const plugInHybridWithoutFuelDTO = { ...priusPrimeDTO, comb08: '0' }
    mockFuelEconomyApi([camryDTO, plugInHybridWithoutFuelDTO])
    compare(['47085', '47501'])

    render(<Compare />)

    await screen.findByText('Toyota Camry')
    const energyCostRow = screen.getByText(TEXTS.compare.energyCost).closest('tr')
    expect(within(energyCostRow!).getByText(TEXTS.compare.noData)).not.toHaveClass(/best/)
    expect(
      within(energyCostRow!).queryByText(TEXTS.compare.noData + TEXTS.compare.plugInHybridMark),
    ).not.toBeInTheDocument()
    expect(within(energyCostRow!).getByText(TEXTS.compare.energyCostValue('13,95'))).toHaveClass(/best/)
    expect(screen.getByText(TEXTS.compare.plugInHybridNote)).toBeInTheDocument()
  })

  it('highlights nothing when there is a single vehicle', async () => {
    mockFuelEconomyApi([camryDTO])
    compare(['47085'])

    render(<Compare />)

    await screen.findByText('Toyota Camry')
    const energyCostRow = screen.getByText(TEXTS.compare.energyCost).closest('tr')
    expect(within(energyCostRow!).getByText(TEXTS.compare.energyCostValue('13,95'))).not.toHaveClass(/best/)
    const co2Row = screen.getByText(TEXTS.compare.co2).closest('tr')
    expect(within(co2Row!).getByText('210')).not.toHaveClass(/best/)
  })

  it('highlights every vehicle tied for the cheapest energy cost', async () => {
    const camryTwinDTO = { ...camryDTO, id: '1' }
    mockFuelEconomyApi([camryDTO, camryTwinDTO])
    compare(['47085', '1'])

    render(<Compare />)

    await screen.findAllByText('Toyota Camry')
    const energyCostRow = screen.getByText(TEXTS.compare.energyCost).closest('tr')
    const cells = within(energyCostRow!).getAllByText(TEXTS.compare.energyCostValue('13,95'))
    expect(cells).toHaveLength(2)
    cells.forEach((cell) => expect(cell).toHaveClass(/best/))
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
