import { armarToken, ahoraEnSegundos } from '../test/tokens'
import { decodificarToken } from './token'

describe('Lógica: utils/token', () => {
  it('11. lee correo, rol y vencimiento del payload de un JWT', () => {
    const exp = ahoraEnSegundos() + 3600
    const datos = decodificarToken(armarToken({ sub: 'admin@test.cl', rol: 'ADMIN', exp }))

    expect(datos.sub).toBe('admin@test.cl')
    expect(datos.rol).toBe('ADMIN')
    expect(datos.exp).toBe(exp)
  })

  it('12. entiende el formato base64url (con "-" y "_") que usa el JWT', () => {
    const token = armarToken({ sub: '>>>???>>>', rol: 'CLIENTE', exp: 1 })
    const payload = token.split('.')[1]

    expect(/[-_]/.test(payload)).toBeTrue()
    expect(decodificarToken(token).sub).toBe('>>>???>>>')
  })

  it('13. devuelve null si el token está mal formado o no existe', () => {
    expect(decodificarToken('esto-no-es-un-jwt')).toBeNull()
    expect(decodificarToken('a.%%%.c')).toBeNull()
    expect(decodificarToken('')).toBeNull()
    expect(decodificarToken(undefined)).toBeNull()
  })
})