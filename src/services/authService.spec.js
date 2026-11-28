import { decodificarToken } from '../utils/token'
import { ahoraEnSegundos } from '../test/tokens'
import { login, registrar } from './authService'

// Estos tests usan el modo de prueba (mock): no necesitan backend.
describe('Servicio: authService (modo mock)', () => {
  it('14. login válido devuelve un token con el correo, el rol y 1 hora de vida', async () => {
    const respuesta = await login('admin@test.cl', 'admin123')
    const datos = decodificarToken(respuesta.token)
    const segundosDeVida = datos.exp - ahoraEnSegundos()

    expect(respuesta.rol).toBe('ADMIN')
    expect(datos.sub).toBe('admin@test.cl')
    expect(datos.rol).toBe('ADMIN')
    expect(segundosDeVida).toBeGreaterThan(3590)
    expect(segundosDeVida).toBeLessThanOrEqual(3600)
  })

  it('15. cada usuario de prueba entra con su propio rol', async () => {
    expect((await login('vendedor@test.cl', 'vendedor123')).rol).toBe('VENDEDOR')
    expect((await login('cliente@test.cl', 'cliente123')).rol).toBe('CLIENTE')
  })

  it('16. ignora mayúsculas y espacios en el correo', async () => {
    const respuesta = await login('  ADMIN@Test.cl ', 'admin123')

    expect(respuesta.correo).toBe('admin@test.cl')
  })

  it('17. rechaza credenciales incorrectas con un mensaje claro', async () => {
    await expectAsync(login('admin@test.cl', 'mala')).toBeRejectedWithError(
      'Correo o contraseña incorrectos.'
    )
    await expectAsync(login('nadie@test.cl', 'admin123')).toBeRejectedWithError(
      'Correo o contraseña incorrectos.'
    )
  })

  it('18. un usuario registrado queda como CLIENTE y ya puede iniciar sesión', async () => {
    const creado = await registrar('registro-prueba@gmail.com', 'clave123')
    const sesion = await login('registro-prueba@gmail.com', 'clave123')

    expect(creado.rol).toBe('CLIENTE')
    expect(sesion.rol).toBe('CLIENTE')
  })

  it('19. no permite registrar dos veces el mismo correo', async () => {
    await expectAsync(registrar('cliente@test.cl', 'otraclave')).toBeRejectedWithError(
      'Ese correo ya está registrado.'
    )
    await expectAsync(registrar('CLIENTE@test.cl', 'otraclave')).toBeRejectedWithError(
      'Ese correo ya está registrado.'
    )
  })
})