import { Container } from 'react-bootstrap'
import OrdenesSeccion from '../components/organisms/OrdenesSeccion'
import { listarMisBoletas } from '../services/boletaService'

export default function MisCompras() {
  return (
    <Container>
      <h1 className="parodia">Mis compras</h1>
      <OrdenesSeccion
        cargar={listarMisBoletas}
        mostrarCliente={false}
        textoVacio="Aún no has realizado ninguna compra."
      />
    </Container>
  )
}
