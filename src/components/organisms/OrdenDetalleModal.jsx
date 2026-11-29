import { Modal, Table } from 'react-bootstrap'
import Button from '../atoms/Button'

function OrdenDetalleModal({ orden, onClose }) {
  if (!orden) return null

  return (
    <Modal show centered size="lg" onHide={onClose} contentClassName="modal-warframe">
      <Modal.Header closeButton closeVariant="white" closeLabel="Cerrar">
        <Modal.Title>Orden #{orden.id}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="mb-1">
          <strong>Fecha:</strong> {new Date(orden.fecha).toLocaleString('es-CL')}
        </p>
        {orden.correo && (
          <p>
            <strong>Cliente:</strong> {orden.correo}
          </p>
        )}

        <Table responsive borderless variant="dark" className="align-middle admin-tabla">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Precio</th>
              <th>Cantidad</th>
              <th className="text-end">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {orden.detalles.map((d) => (
              <tr key={d.productoId}>
                <td>{d.nombre}</td>
                <td className="text-nowrap">{d.precioUnitario} Platinum</td>
                <td>{d.cantidad}</td>
                <td className="text-end text-nowrap">{d.subtotal} Platinum</td>
              </tr>
            ))}
          </tbody>
        </Table>

        <p className="text-end mb-0 admin-precio">Total: {orden.total} Platinum</p>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-light" onClick={onClose}>Cerrar</Button>
      </Modal.Footer>
    </Modal>
  )
}

export default OrdenDetalleModal
