import { Container, Nav, Navbar } from 'react-bootstrap'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import Image from '../atoms/Image'
import useAuth from '../../hooks/useAuth'
import { ruta } from '../../utils/ruta'

function NavBar({ cantidadCarrito = 0 }) {
  const { usuario, tieneRol, logout } = useAuth()
  const navigate = useNavigate()

  const esVendedor = tieneRol('VENDEDOR')
  const puedeVerPanel = tieneRol('ADMIN', 'VENDEDOR')

  const salir = () => {
    logout()
    navigate('/')
  }

  return (
    <Navbar expand="md" variant="dark" className="site-header">
      <Container fluid>
        <Navbar.Brand as={Link} to="/">
          <Image src={ruta('imagenes/logo.webp')} alt="Warframe Logo" className="logo" />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-principal" />
        <Navbar.Collapse id="menu-principal">
          <Nav className="mx-auto">
            {!esVendedor && (
              <>
                <Nav.Link as={NavLink} to="/contacto">Contáctenos</Nav.Link>
                <Nav.Link as={NavLink} to="/productos">Productos</Nav.Link>
                <Nav.Link as={NavLink} to="/carrito">Carrito ({cantidadCarrito})</Nav.Link>
                {tieneRol('CLIENTE', 'ADMIN') && (
                  <Nav.Link as={NavLink} to="/mis-compras">Mis compras</Nav.Link>
                )}
              </>
            )}
            {puedeVerPanel && <Nav.Link as={NavLink} to="/admin">Panel</Nav.Link>}
          </Nav>
          <Nav className="align-items-md-center">
            {usuario ? (
              <>
                <span className="navbar-usuario" title={usuario.correo}>{usuario.correo}</span>
                <span className="navbar-rol">{usuario.rol}</span>
                <Nav.Link as="button" type="button" className="link-sesion" onClick={salir}>
                  Cerrar Sesión
                </Nav.Link>
              </>
            ) : (
              <Nav.Link as={NavLink} to="/login" className="link-sesion">Iniciar Sesión</Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

export default NavBar
