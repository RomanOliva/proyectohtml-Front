import { useCallback, useEffect, useMemo, useState } from 'react'
import { iniciarSesion, registrarUsuario } from '../services/authService'
import { leerToken } from '../utils/jwt'
import { sesionDesdeToken } from '../utils/sesion'
import { AuthContext } from './AuthContext'

const MAX_TIMEOUT = 2147483647

function leerSesionGuardada() {
  try {
    const token = localStorage.getItem('token')
    const sesion = sesionDesdeToken(token)
    if (!sesion) localStorage.removeItem('token')
    return sesion
  } catch {
    return null
  }
}

export default function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerSesionGuardada)

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setUsuario(null)
  }, [])

  const login = useCallback(async (credenciales) => {
    const { token, usuario: nuevo } = await iniciarSesion(credenciales)
    localStorage.setItem('token', token)
    setUsuario(nuevo)
    return nuevo
  }, [])

  useEffect(() => {
    window.addEventListener('sesion-expirada', logout)
    return () => window.removeEventListener('sesion-expirada', logout)
  }, [logout])

  useEffect(() => {
    if (!usuario) return undefined
    const exp = leerToken(localStorage.getItem('token'))?.exp
    if (typeof exp !== 'number') return undefined
    const restante = Math.min(Math.max(exp * 1000 - Date.now(), 0), MAX_TIMEOUT)
    const temporizador = setTimeout(logout, restante)
    return () => clearTimeout(temporizador)
  }, [usuario, logout])

  const valor = useMemo(
    () => ({
      usuario,
      estaAutenticado: usuario !== null,
      tieneRol: (...roles) => usuario !== null && roles.includes(usuario.rol),
      login,
      logout,
      registrar: registrarUsuario,
    }),
    [usuario, login, logout]
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
