import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import useAuth from '../hooks/useAuth'
import { crearTokenMock } from '../utils/jwt'
import AuthProvider from './AuthProvider'

function Panel() {
  const { usuario, tieneRol, login, logout } = useAuth()
  return (
    <div>
      <p>{usuario ? `Sesión: ${usuario.correo} (${usuario.rol})` : 'Sin sesión'}</p>
      <p>{tieneRol('ADMIN') ? 'es admin' : 'no es admin'}</p>
      <button onClick={() => login({ correo: 'admin@warframe.cl', password: 'Admin123' })}>entrar</button>
      <button onClick={logout}>salir</button>
    </div>
  )
}

const montar = () => render(<AuthProvider><Panel /></AuthProvider>)
const token = (exp) => crearTokenMock({ sub: 'admin@warframe.cl', rol: 'ADMIN', exp })
const ahora = () => Math.floor(Date.now() / 1000)

describe('Contexto: AuthProvider (sesión)', () => {
  beforeEach(() => localStorage.removeItem('token'))
  afterEach(() => localStorage.removeItem('token'))

  it('42. restaura la sesión desde el token guardado, como al recargar la página', () => {
    localStorage.setItem('token', token(ahora() + 3600))
    montar()
    expect(screen.getByText('Sesión: admin@warframe.cl (ADMIN)')).toBeTruthy()
    expect(screen.getByText('es admin')).toBeTruthy()
  })

  it('43. descarta y borra un token vencido', () => {
    localStorage.setItem('token', token(ahora() - 10))
    montar()
    expect(screen.getByText('Sin sesión')).toBeTruthy()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('44. iniciar sesión guarda el token y cerrar sesión lo elimina', async () => {
    montar()
    await userEvent.click(screen.getByRole('button', { name: 'entrar' }))
    expect(await screen.findByText('Sesión: admin@warframe.cl (ADMIN)')).toBeTruthy()
    expect(localStorage.getItem('token')).not.toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'salir' }))
    expect(screen.getByText('Sin sesión')).toBeTruthy()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('45. cierra la sesión cuando el backend avisa que el token ya no es válido', async () => {
    localStorage.setItem('token', token(ahora() + 3600))
    montar()
    window.dispatchEvent(new Event('sesion-expirada'))
    expect(await screen.findByText('Sin sesión')).toBeTruthy()
  })
})
