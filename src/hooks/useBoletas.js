import { useEffect, useState } from 'react'

export default function useBoletas(cargar) {
  const [estado, setEstado] = useState({ boletas: [], cargando: true, error: null })
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    const control = new AbortController()
    setEstado((e) => ({ ...e, cargando: true, error: null }))

    cargar({ signal: control.signal })
      .then((boletas) => setEstado({ boletas, cargando: false, error: null }))
      .catch((err) => {
        if (err.name === 'AbortError') return
        setEstado({ boletas: [], cargando: false, error: err.message })
      })

    return () => control.abort()
  }, [cargar, intento])

  return { ...estado, reintentar: () => setIntento((n) => n + 1) }
}
