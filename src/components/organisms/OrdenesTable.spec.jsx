import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import OrdenesTable from './OrdenesTable'

const ordenes = [
  { id: 1001, correo: 'cliente@gmail.com', fecha: '2026-11-18T15:30:00.000Z', total: 240, detalles: [] },
  { id: 1002, correo: 'otro@gmail.com', fecha: '2026-11-19T21:10:00.000Z', total: 180, detalles: [] },
]

describe('Organism: OrdenesTable', () => {
  it('40. lista las órdenes, abre el detalle (spy) y oculta la columna cliente cuando se pide', async () => {
    const onView = jasmine.createSpy('onView')
    const { rerender } = render(<OrdenesTable ordenes={ordenes} onView={onView} />)

    expect(screen.getByText('#1001')).toBeTruthy()
    expect(screen.getByText('otro@gmail.com')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Ver detalle de la orden 1002' }))
    expect(onView).toHaveBeenCalledWith(ordenes[1])

    rerender(<OrdenesTable ordenes={ordenes} onView={onView} mostrarCliente={false} />)
    expect(screen.queryByText('otro@gmail.com')).toBeNull()
  })

  it('41. muestra el texto indicado cuando no hay órdenes', () => {
    render(<OrdenesTable ordenes={[]} onView={() => {}} textoVacio="Aún no has realizado ninguna compra." />)
    expect(screen.getByText('Aún no has realizado ninguna compra.')).toBeTruthy()
  })
})
