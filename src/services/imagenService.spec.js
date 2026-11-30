import { subirImagen, validarImagen } from './imagenService'

const archivo = (tipo = 'image/png', tamano = 1024) =>
  new File([new Uint8Array(tamano)], 'foto.png', { type: tipo })

describe('Servicio: imagenService (imgbb)', () => {
  let fetchOriginal
  beforeEach(() => { fetchOriginal = window.fetch })
  afterEach(() => { window.fetch = fetchOriginal })

  it('40. rechaza formatos que no son imagen y archivos demasiado pesados', () => {
    expect(validarImagen(archivo('application/pdf'))).toContain('Formato no permitido')
    expect(validarImagen(archivo('image/png', 6 * 1024 * 1024))).toContain('5 MB')
    expect(validarImagen(archivo())).toBeNull()
  })

  it('41. sube la imagen y devuelve la URL directa de imgbb', async () => {
    let enviado
    window.fetch = async (url, opciones) => {
      enviado = { url, opciones }
      return new Response(JSON.stringify({ success: true, data: { url: 'https://i.ibb.co/abc/foto.png' } }), {
        status: 200,
      })
    }
    const url = await subirImagen(archivo(), { clave: 'CLAVE_FALSA' })
    expect(url).toBe('https://i.ibb.co/abc/foto.png')
    expect(enviado.url).toBe('https://api.imgbb.com/1/upload')
    expect(enviado.opciones.body.get('key')).toBe('CLAVE_FALSA')
    expect(enviado.opciones.body.get('image')).toBeTruthy()
  })

  it('42. informa el error cuando imgbb rechaza la subida', async () => {
    window.fetch = async () =>
      new Response(JSON.stringify({ success: false, error: { message: 'Invalid API v1 key.' } }), {
        status: 400,
      })
    await expectAsync(subirImagen(archivo(), { clave: 'mala' }))
      .toBeRejectedWithError('imgbb rechazó la imagen: Invalid API v1 key.')
  })

  it('43. falla con un mensaje claro si no hay clave configurada', async () => {
    await expectAsync(subirImagen(archivo(), { clave: '' }))
      .toBeRejectedWithError('Falta configurar VITE_IMGBB_KEY para subir imágenes.')
  })
})
