import { boletasMock } from '../data/boletasMock'
import { armarDetalles, calcularTotal } from '../utils/carrito'
import { sesionDesdeToken } from '../utils/sesion'
import { api, ApiError, usarMock } from './api'
import { descontarStockMock } from './productoService'

const CLAVE_BOLETAS = 'boletas_mock_v1'
const RUTA = '/api/v1/boletas'

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function leerBoletas() {
  try {
    const guardadas = JSON.parse(localStorage.getItem(CLAVE_BOLETAS))
    if (Array.isArray(guardadas)) return guardadas
  } catch {
    /* sin datos guardados: se usa la semilla */
  }
  return boletasMock.map((b) => ({ ...b }))
}

const sesionActual = () => sesionDesdeToken(localStorage.getItem('token'))

function exigirSesion() {
  const sesion = sesionActual()
  if (!sesion) throw new ApiError('Debes iniciar sesión para continuar.', 401)
  return sesion
}

export function normalizarBoleta(b) {
  return {
    id: b.id ?? b.numero ?? b.idBoleta,
    correo: b.correo ?? '',
    total: Number(b.total),
    fecha: b.fecha ?? new Date().toISOString(),
    detalles: (b.detalles ?? []).map((d) => ({
      productoId: d.productoId,
      nombre: d.nombre,
      cantidad: d.cantidad,
      precioUnitario: d.precioUnitario,
      subtotal: d.subtotal ?? d.precioUnitario * d.cantidad,
    })),
  }
}

const masRecientesPrimero = (lista) => [...lista].sort((a, b) => new Date(b.fecha) - new Date(a.fecha))

export async function crearBoleta(carrito) {
  if (carrito.length === 0) throw new ApiError('El carrito está vacío.', 400)

  if (usarMock()) {
    await esperar(600)
    const sesion = sesionActual()
    if (!sesion) throw new ApiError('Debes iniciar sesión para comprar.', 401)

    descontarStockMock(armarDetalles(carrito))
    const boletas = leerBoletas()
    const boleta = {
      id: boletas.reduce((max, b) => Math.max(max, b.id), 1000) + 1,
      correo: sesion.correo,
      fecha: new Date().toISOString(),
      total: calcularTotal(carrito),
      detalles: carrito.map((item) => ({
        productoId: item.id,
        nombre: item.nombre,
        cantidad: item.cantidad,
        precioUnitario: item.precio,
        subtotal: item.precio * item.cantidad,
      })),
    }
    localStorage.setItem(CLAVE_BOLETAS, JSON.stringify([...boletas, boleta]))
    return normalizarBoleta(boleta)
  }

  const datos = await api(RUTA, { method: 'POST', body: { detalles: armarDetalles(carrito) } })
  return normalizarBoleta(datos ?? {})
}

export async function listarBoletas({ signal } = {}) {
  if (usarMock()) {
    await esperar(400)
    const sesion = exigirSesion()
    if (sesion.rol !== 'ADMIN' && sesion.rol !== 'VENDEDOR') {
      throw new ApiError('No tienes permisos para realizar esta acción.', 403)
    }
    return masRecientesPrimero(leerBoletas()).map(normalizarBoleta)
  }
  const datos = await api(RUTA, { signal })
  return masRecientesPrimero(datos ?? []).map(normalizarBoleta)
}

export async function listarMisBoletas({ signal } = {}) {
  if (usarMock()) {
    await esperar(400)
    const sesion = exigirSesion()
    return masRecientesPrimero(leerBoletas().filter((b) => b.correo === sesion.correo)).map(normalizarBoleta)
  }
  const datos = await api(`${RUTA}/mias`, { signal })
  return masRecientesPrimero(datos ?? []).map(normalizarBoleta)
}
