// Organismo: menú lateral del panel de administración.
// La recepcionista ve lo que le corresponde (agenda, pacientes, catálogo, críticos y reportes);
// usuarios y categorías son solo del Administrador.
import { Nav } from 'react-bootstrap'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const opciones = [
  { ruta: '/admin', texto: 'Inicio', soloAdmin: false },
  { ruta: '/admin/citas', texto: 'Agenda de citas', soloAdmin: false },
  { ruta: '/admin/pacientes', texto: 'Pacientes y fichas', soloAdmin: false },
  { ruta: '/admin/servicios', texto: 'Servicios', soloAdmin: false },
  { ruta: '/admin/criticos', texto: 'Ítems críticos', soloAdmin: false },
  { ruta: '/admin/reportes', texto: 'Reportes', soloAdmin: false },
  { ruta: '/admin/categorias', texto: 'Categorías', soloAdmin: true },
  { ruta: '/admin/usuarios', texto: 'Usuarios', soloAdmin: true },
  { ruta: '/perfil', texto: 'Mi perfil', soloAdmin: false },
]

function MenuAdmin() {
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'Administrador'
  const visibles = opciones.filter((o) => esAdmin || !o.soloAdmin)

  return (
    <Nav className="menu-admin flex-lg-column flex-nowrap" as="ul">
      {visibles.map((opcion) => (
        <Nav.Item as="li" key={opcion.ruta}>
          <Nav.Link as={NavLink} to={opcion.ruta} end={opcion.ruta === '/admin'}>
            {opcion.texto}
          </Nav.Link>
        </Nav.Item>
      ))}
    </Nav>
  )
}

export default MenuAdmin
