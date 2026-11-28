function base64url(objeto) {
  return btoa(JSON.stringify(objeto)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

// arma un JWT de prueba (sin firma) con el payload indicado
export function armarToken(payload) {
  return `${base64url({ alg: 'none' })}.${base64url(payload)}.firma`
}

// segundos desde 1970, como usa el campo "exp" de un JWT
export const ahoraEnSegundos = () => Math.floor(Date.now() / 1000)