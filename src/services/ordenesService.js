import { ordenes as ordenesEjemplo } from '../data/ordenes'
import { decodificarToken } from '../utils/token'
import { request, USAR_MOCK } from './api'

const RUTA = '/api/v1/boletas'

// copia en la memoria que simula la base de datos mientras no hay backend
let mock = [...ordenesEjemplo]

export async function listarOrdenes() {
  if (USAR_MOCK) return [...mock]
  return request(RUTA)
}

export async function crearOrden(carrito) {
  if (USAR_MOCK) {
    const token = localStorage.getItem('token')
    const correo = (token && decodificarToken(token)?.sub) || 'desconocido'
    const id = mock.reduce((max, o) => Math.max(max, o.id), 1000) + 1

    const detalles = carrito.map((item) => ({
      productoId: item.id,
      nombre: item.nombre,
      cantidad: item.cantidad,
      precioUnitario: item.precio,
      subtotal: item.precio * item.cantidad,
    }))

    const nueva = {
      id,
      correo,
      fecha: new Date().toISOString(),
      total: detalles.reduce((suma, d) => suma + d.subtotal, 0),
      detalles,
    }
    mock = [...mock, nueva]
    return nueva
  }

  return request(RUTA, {
    method: 'POST',
    body: {
      detalles: carrito.map((item) => ({ productoId: item.id, cantidad: item.cantidad })),
    },
  })
}