import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { armarToken, ahoraEnSegundos } from '../test/tokens'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './authContext'

function Panel() {
  const { usuario, estaAutenticado, tieneRol, iniciarSesion, cerrarSesion } = useAuth()

  return (
    <div>
      <p>{estaAutenticado ? `Sesión: ${usuario.correo} (${usuario.rol})` : 'Sin sesión'}</p>
      <p>{tieneRol('ADMIN') ? 'es admin' : 'no es admin'}</p>
      <button onClick={() => iniciarSesion('admin@test.cl', 'admin123')}>entrar</button>
      <button onClick={cerrarSesion}>salir</button>
    </div>
  )
}

const mostrar = () =>
  render(
    <AuthProvider>
      <Panel />
    </AuthProvider>
  )

describe('Contexto: AuthProvider (sesión)', () => {
  beforeEach(() => localStorage.removeItem('token'))
  afterEach(() => localStorage.removeItem('token'))

  it('20. restaura la sesión desde el token guardado (como al recargar con F5)', () => {
    const exp = ahoraEnSegundos() + 3600
    localStorage.setItem('token', armarToken({ sub: 'admin@test.cl', rol: 'ADMIN', exp }))

    mostrar()

    expect(screen.getByText('Sesión: admin@test.cl (ADMIN)')).toBeTruthy()
    expect(screen.getByText('es admin')).toBeTruthy()
  })

  it('21. descarta y borra un token vencido', () => {
    const exp = ahoraEnSegundos() - 10
    localStorage.setItem('token', armarToken({ sub: 'admin@test.cl', rol: 'ADMIN', exp }))

    mostrar()

    expect(screen.getByText('Sin sesión')).toBeTruthy()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('22. iniciar sesión guarda el token y cerrar sesión lo elimina', async () => {
    mostrar()
    expect(screen.getByText('Sin sesión')).toBeTruthy()

    await userEvent.click(screen.getByRole('button', { name: 'entrar' }))

    expect(await screen.findByText('Sesión: admin@test.cl (ADMIN)')).toBeTruthy()
    expect(localStorage.getItem('token')).not.toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'salir' }))

    expect(await screen.findByText('Sin sesión')).toBeTruthy()
    expect(localStorage.getItem('token')).toBeNull()
  })
})