import { Table } from 'react-bootstrap'
import Button from '../atoms/Button'
import Text from '../atoms/Text'

function OrdenesTable({ ordenes, onView, mostrarCliente = true, textoVacio = 'No hay órdenes registradas.' }) {
  if (ordenes.length === 0) {
    return (
      <div className="panel-dark text-center">
        <Text className="mb-0">{textoVacio}</Text>
      </div>
    )
  }

  return (
    <div className="panel-dark admin-tabla">
      <Table responsive borderless variant="dark" className="align-middle mb-0">
        <thead>
          <tr>
            <th>N° Orden</th>
            <th>Fecha</th>
            {mostrarCliente && <th>Cliente</th>}
            <th>Total</th>
            <th className="text-end">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {ordenes.map((o) => (
            <tr key={o.id}>
              <td className="admin-producto__nombre">#{o.id}</td>
              <td className="text-nowrap">{new Date(o.fecha).toLocaleString('es-CL')}</td>
              {mostrarCliente && <td>{o.correo}</td>}
              <td className="admin-precio text-nowrap">{o.total} Platinum</td>
              <td className="text-end">
                <Button
                  size="sm"
                  variant="outline-info"
                  aria-label={`Ver detalle de la orden ${o.id}`}
                  onClick={() => onView(o)}
                >
                  Ver detalle
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  )
}

export default OrdenesTable
