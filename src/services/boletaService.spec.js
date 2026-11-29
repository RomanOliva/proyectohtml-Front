import { crearTokenMock } from '../utils/jwt'
import { crearBoleta, listarBoletas, listarMisBoletas } from './boletaService'
import { listarProductos } from './productoService'

const carrito = [
  { id: 3, nombre: 'Soma Prime', precio: 60, cantidad: 2 },
  { id: 5, nombre: 'Serration', precio: 20, cantidad: 1 },
]

const iniciarComo = (correo, rol) => {
  const ahora = Math.floor(Date.now() / 1000)
  localStorage.setItem('token', crearTokenMock({ sub: correo, rol, exp: ahora + 3600 }))
}

describe('Servicio: boletaService (modo demostración)', () => {
  beforeEach(() => {
    localStorage.removeItem('boletas_mock_v1')
    localStorage.removeItem('productos_mock_v1')
    localStorage.removeItem('token')
  })

  it('32. rechaza la compra sin sesión y la registra con sesión calculando el total', async () => {
    await expectAsync(crearBoleta(carrito)).toBeRejectedWithError('Debes iniciar sesión para comprar.')

    iniciarComo('c@gmail.com', 'CLIENTE')
    const boleta = await crearBoleta(carrito)
    expect(boleta.total).toBe(140)
    expect(boleta.correo).toBe('c@gmail.com')
    expect(boleta.detalles.length).toBe(2)
    expect(boleta.detalles[0].subtotal).toBe(120)

    await expectAsync(crearBoleta([])).toBeRejectedWithError('El carrito está vacío.')
  })

  it('35. la compra descuenta el stock y rechaza cantidades mayores a las disponibles', async () => {
    iniciarComo('c@gmail.com', 'CLIENTE')

    const antes = (await listarProductos()).find((p) => p.id === 3).stock
    await crearBoleta([{ id: 3, nombre: 'Soma Prime', precio: 60, cantidad: 2 }])
    const despues = (await listarProductos()).find((p) => p.id === 3).stock
    expect(despues).toBe(antes - 2)

    await expectAsync(crearBoleta([{ id: 3, nombre: 'Soma Prime', precio: 60, cantidad: despues + 1 }]))
      .toBeRejectedWithError(/Stock insuficiente de «Soma Prime»/)
    expect((await listarProductos()).find((p) => p.id === 3).stock).toBe(despues)
  })

  it('37. cada cliente ve solo sus compras y solo admin o vendedor ven todas', async () => {
    iniciarComo('cliente@gmail.com', 'CLIENTE')
    const mias = await listarMisBoletas()
    expect(mias.length).toBeGreaterThan(0)
    expect(mias.every((b) => b.correo === 'cliente@gmail.com')).toBe(true)
    await expectAsync(listarBoletas()).toBeRejectedWithError('No tienes permisos para realizar esta acción.')

    iniciarComo('vendedor@warframe.cl', 'VENDEDOR')
    const todas = await listarBoletas()
    expect(todas.length).toBeGreaterThan(mias.length)
    expect(new Date(todas[0].fecha) >= new Date(todas[todas.length - 1].fecha)).toBe(true)
  })
})
