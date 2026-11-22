// Protege una ruta: sin sesión manda al login; con un rol no permitido, al inicio.
// Esto solo ordena la interfaz: el backend vuelve a comprobar el token y el rol en cada solicitud.
import { Spinner } from 'react-bootstrap'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function RutaProtegida(props) {
  const { usuario, cargando } = useAuth()
  const ubicacion = useLocation()

  // Mientras se recupera la sesión después de recargar, todavía no se sabe quién es.
  if (cargando) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando sesión...</span>
        </Spinner>
      </div>
    )
  }
  if (!usuario) {
    // "state.desde" permite volver a esta página después de iniciar sesión.
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  }
  if (props.roles && !props.roles.includes(usuario.rol)) {
    return <Navigate to="/" replace state={{ aviso: 'No tienes permiso para entrar a esa página.' }} />
  }
  return props.children
}

export default RutaProtegida
