import { ApiError } from './api'

const CLAVE = (import.meta.env?.VITE_IMGBB_KEY ?? '').trim()
const ENDPOINT = 'https://api.imgbb.com/1/upload'

export const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
export const TAMANO_MAXIMO_MB = 5

export const imgbbConfigurado = () => CLAVE !== ''

export function validarImagen(archivo) {
  if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
    return 'Formato no permitido. Usa JPG, PNG, WEBP o GIF.'
  }
  if (archivo.size > TAMANO_MAXIMO_MB * 1024 * 1024) {
    return `La imagen no puede pesar más de ${TAMANO_MAXIMO_MB} MB.`
  }
  return null
}

export async function subirImagen(archivo, { clave = CLAVE, signal } = {}) {
  if (!clave) {
    throw new ApiError('Falta configurar VITE_IMGBB_KEY para subir imágenes.', 0)
  }
  const problema = validarImagen(archivo)
  if (problema) throw new ApiError(problema, 400)

  const formulario = new FormData()
  formulario.append('key', clave)
  formulario.append('image', archivo)

  let res
  try {
    res = await fetch(ENDPOINT, { method: 'POST', body: formulario, signal })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError('No se pudo conectar con imgbb. Revisa tu conexión.', 0)
  }

  let json = null
  try {
    json = await res.json()
  } catch {
    /* respuesta sin JSON: se informa más abajo */
  }

  if (!res.ok || !json?.success) {
    const motivo = json?.error?.message ?? `Error ${res.status}`
    throw new ApiError(`imgbb rechazó la imagen: ${motivo}`, res.status)
  }

  const url = json.data?.url ?? json.data?.display_url
  if (!url) throw new ApiError('imgbb no devolvió la URL de la imagen.', 502)
  return url
}
