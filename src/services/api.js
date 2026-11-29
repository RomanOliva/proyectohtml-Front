const CRUDO = (import.meta.env?.VITE_API_URL ?? '').trim()
const BASE_URL = CRUDO.replace(/\/+$/, '').replace(/\/api\/v1$/, '')
const BANDERA_MOCK = import.meta.env?.VITE_USAR_MOCK ?? import.meta.env?.VITE_USE_MOCK

export const usarMock = () => BASE_URL === '' || BANDERA_MOCK === 'true'

export class ApiError extends Error {
  constructor(mensaje, estado) {
    super(mensaje)
    this.name = 'ApiError'
    this.estado = estado
  }
}

async function leerMensaje(res) {
  try {
    const datos = await res.json()
    const base = datos.mensaje ?? datos.message ?? datos.error ?? `Error ${res.status}`
    return Array.isArray(datos.detalles) && datos.detalles.length
      ? `${base}: ${datos.detalles.join(', ')}`
      : base
  } catch {
    return `Error ${res.status}`
  }
}

export async function api(path, { method = 'GET', body, auth = true, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const token = localStorage.getItem('token')
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError('No se pudo conectar con el servidor. Si acaba de despertar, intenta de nuevo en unos segundos.', 0)
  }

  if (res.status === 401 && auth && token) {
    localStorage.removeItem('token')
    window.dispatchEvent(new Event('sesion-expirada'))
  }

  if (!res.ok) throw new ApiError(await leerMensaje(res), res.status)
  return res.status === 204 ? null : res.json()
}
