export const boletasMock = [
  {
    id: 1001,
    correo: 'cliente@gmail.com',
    fecha: '2026-11-18T15:30:00.000Z',
    total: 240,
    detalles: [
      { productoId: 3, nombre: 'Soma Prime', cantidad: 2, precioUnitario: 60, subtotal: 120 },
      { productoId: 5, nombre: 'Serration', cantidad: 6, precioUnitario: 20, subtotal: 120 },
    ],
  },
  {
    id: 1002,
    correo: 'jugador@gmail.com',
    fecha: '2026-11-19T21:10:00.000Z',
    total: 180,
    detalles: [{ productoId: 1, nombre: 'Rhino', cantidad: 1, precioUnitario: 180, subtotal: 180 }],
  },
  {
    id: 1003,
    correo: 'cliente@gmail.com',
    fecha: '2026-11-20T18:45:00.000Z',
    total: 35,
    detalles: [
      { productoId: 9, nombre: 'Célula Orokin', cantidad: 1, precioUnitario: 15, subtotal: 15 },
      { productoId: 7, nombre: 'Ranura de Warframe', cantidad: 1, precioUnitario: 20, subtotal: 20 },
    ],
  },
]
