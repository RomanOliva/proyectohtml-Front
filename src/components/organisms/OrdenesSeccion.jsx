import { useState } from 'react'
import EstadoCarga from '../molecules/EstadoCarga'
import EstadoError from '../molecules/EstadoError'
import useBoletas from '../../hooks/useBoletas'
import OrdenDetalleModal from './OrdenDetalleModal'
import OrdenesTable from './OrdenesTable'

function OrdenesSeccion({ cargar, mostrarCliente = true, textoVacio }) {
  const { boletas, cargando, error, reintentar } = useBoletas(cargar)
  const [seleccionada, setSeleccionada] = useState(null)

  if (cargando) return <EstadoCarga mensaje="Cargando órdenes..." />
  if (error) return <EstadoError mensaje={error} onRetry={reintentar} />

  return (
    <>
      <OrdenesTable
        ordenes={boletas}
        mostrarCliente={mostrarCliente}
        textoVacio={textoVacio}
        onView={setSeleccionada}
      />
      <OrdenDetalleModal orden={seleccionada} onClose={() => setSeleccionada(null)} />
    </>
  )
}

export default OrdenesSeccion
