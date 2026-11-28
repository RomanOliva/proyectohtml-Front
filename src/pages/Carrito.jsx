import { useState } from 'react'
import { Alert, Container } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import Button from '../components/atoms/Button'
import CartTable from '../components/organisms/CartTable'
import { useAuth } from '../context/authContext'
import { crearOrden } from '../services/ordenesService'

export default function Carrito({ carrito, onRemove, onClear }) {
  const navigate = useNavigate()
  const { estaAutenticado } = useAuth()
  const [comprando, setComprando] = useState(false)
  const [error, setError] = useState('')
  const [ordenCreada, setOrdenCreada] = useState(null)

  const finalizarCompra = async () => {
    if (!estaAutenticado) {
      navigate('/login')
      return
    }

    try {
      setComprando(true)
      setError('')
      const orden = await crearOrden(carrito)
      setOrdenCreada(orden)
      onClear()
    } catch (e) {
      setError(e.message)
    } finally {
      setComprando(false)
    }
  }

  return (
    <Container>
      <h1 className="parodia">Tu carrito</h1>

      {ordenCreada && (
        <Alert variant="success">
          ¡Compra realizada! Orden #{ordenCreada.id} por {ordenCreada.total} Platinum.
        </Alert>
      )}

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <CartTable carrito={carrito} onRemove={onRemove} />

      {carrito.length > 0 && (
        <div className="d-flex justify-content-end mt-3">
          <Button variant="info" onClick={finalizarCompra} disabled={comprando}>
            {comprando
              ? 'Procesando...'
              : estaAutenticado
                ? 'Finalizar compra'
                : 'Inicia sesión para comprar'}
          </Button>
        </div>
      )}
    </Container>
  )
}