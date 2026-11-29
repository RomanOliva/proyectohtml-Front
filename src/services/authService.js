import { crearTokenMock } from '../utils/jwt'
import { crearSesion, ROLES } from '../utils/sesion'
import { api, ApiError, usarMock } from './api'

const CLAVE_USUARIOS = 'usuarios_mock'
const VIDA_TOKEN_MOCK_SEGUNDOS = 60 * 60

const USUARIOS_SEMILLA = [
  { correo: 'admin@warframe.cl', password: 'Admin123', rol: ROLES.ADMIN },
  { correo: 'vendedor@warframe.cl', password: 'Vendedor123', rol: ROLES.VENDEDOR },
  { correo: 'cliente@gmail.com', password: 'Cliente123', rol: ROLES.CLIENTE },
]

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const normalizarCorreo = (correo) => correo.trim().toLowerCase()

function leerRegistrados() {
  try {
    const guardados = JSON.parse(localStorage.getItem(CLAVE_USUARIOS))
    return Array.isArray(guardados) ? guardados : []
  } catch {
    return []
  }
}

const todosLosUsuarios = () => [...USUARIOS_SEMILLA, ...leerRegistrados()]

export async function iniciarSesion({ correo, password }) {
  const correoNormal = normalizarCorreo(correo)

  if (usarMock()) {
    await esperar(400)
    const usuario = todosLosUsuarios().find(
      (u) => u.correo === correoNormal && u.password === password
    )
    if (!usuario) throw new ApiError('Correo o contraseña incorrectos.', 401)

    const ahora = Math.floor(Date.now() / 1000)
    const token = crearTokenMock({
      sub: usuario.correo,
      rol: usuario.rol,
      iat: ahora,
      exp: ahora + VIDA_TOKEN_MOCK_SEGUNDOS,
    })
    return crearSesion({ token, rol: usuario.rol, correo: usuario.correo })
  }

  const datos = await api('/api/v1/auth/login', {
    method: 'POST',
    body: { correo: correoNormal, password },
    auth: false,
  })
  return crearSesion(datos, correoNormal)
}

export async function registrarUsuario({ correo, password }) {
  const correoNormal = normalizarCorreo(correo)

  if (usarMock()) {
    await esperar(400)
    if (todosLosUsuarios().some((u) => u.correo === correoNormal)) {
      throw new ApiError('Ese correo ya está registrado.', 409)
    }
    const nuevo = { correo: correoNormal, password, rol: ROLES.CLIENTE }
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify([...leerRegistrados(), nuevo]))
    return null
  }

  return api('/api/v1/auth/register', {
    method: 'POST',
    body: { correo: correoNormal, password },
    auth: false,
  })
}
