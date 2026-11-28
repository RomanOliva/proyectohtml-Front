import { useEffect, useState } from 'react'
import { Alert, Container } from 'react-bootstrap'
import Text from '../components/atoms/Text'
import AdminOrdenDetalle from '../components/organisms/AdminOrdenDetalle'
import AdminOrdenesTable from '../components/organisms/AdminOrdenesTable'
import { listarMisOrdenes } from '../services/ordenesService'

export default function MisCompras() {
  const [ordenes, setOrdenes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [seleccionada, setSeleccionada] = useState(null)

  useEffect(() => {
    async function cargar() {
      try {
        const lista = await listarMisOrdenes()
        setOrdenes([...lista].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)))
      } catch (e) {
        setError(`No se pudieron cargar tus compras: ${e.message}`)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])

  return (
    <Container>
      <h1 className="parodia">Mis compras</h1>

      {error && <Alert variant="danger">{error}</Alert>}
      {cargando && <Text className="text-white">Cargando...</Text>}

      {!cargando && !error && (
        <AdminOrdenesTable
          ordenes={ordenes}
          onView={setSeleccionada}
          mostrarCliente={false}
          textoVacio="Aún no has realizado compras."
        />
      )}

      <AdminOrdenDetalle orden={seleccionada} onClose={() => setSeleccionada(null)} />
    </Container>
  )
}