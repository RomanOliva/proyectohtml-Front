import { ordenes as ordenesEjemplo } from '../data/ordenes'
import { decodificarToken } from '../utils/token'
import { request, USAR_MOCK } from './api'

const RUTA = '/api/v1/boletas'

// Copia en memoria que simula la base de datos mientras no hay backend
let mock = [...ordenesEjemplo]

// Correo de quien tiene la sesión iniciada (solo se usa en modo mock)
function correoActual() {
  const token = localStorage.getItem('token')
  return (token && decodificarToken(token)?.sub) || 'desconocido'
}

export async function listarOrdenes() {
  if (USAR_MOCK) return [...mock]
  return request(RUTA)
}

export async function listarMisOrdenes() {
  if (USAR_MOCK) return mock.filter((o) => o.correo === correoActual())
  return request(`${RUTA}/mias`)
}

export async function crearOrden(carrito) {
  if (USAR_MOCK) {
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
      correo: correoActual(),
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