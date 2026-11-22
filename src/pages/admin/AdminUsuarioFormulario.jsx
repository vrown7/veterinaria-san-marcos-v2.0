// Página admin: nuevo usuario o editar usuario (la misma página, según la URL).
// Al guardar envía los datos a la API: POST /usuarios o PUT /usuarios/{id}.
import { useEffect, useState } from 'react'
import { Alert, Card, Spinner } from 'react-bootstrap'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PlantillaAdmin from '../../components/templates/PlantillaAdmin'
import FormularioUsuario from '../../components/organisms/FormularioUsuario'
import * as usuarioService from '../../services/usuarioService'
import { useAuth } from '../../context/AuthContext'

function AdminUsuarioFormulario() {
  const { id } = useParams()
  const navegar = useNavigate()
  const { usuario: sesion, refrescarSesion } = useAuth()
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(Boolean(id))
  const [errorCarga, setErrorCarga] = useState('')
  const [errorGuardar, setErrorGuardar] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!id) return
    usuarioService
      .obtenerUsuario(id)
      .then(setUsuario)
      .catch((e) => setErrorCarga(e.estado === 404 ? 'Usuario no encontrado' : e.message))
      .finally(() => setCargando(false))
  }, [id])

  if (errorCarga) {
    return (
      <PlantillaAdmin titulo={errorCarga}>
        <Link to="/admin/usuarios">Volver a usuarios</Link>
      </PlantillaAdmin>
    )
  }

  async function guardar(datos) {
    setErrorGuardar('')
    setGuardando(true)
    try {
      if (usuario) {
        await usuarioService.actualizarUsuario(usuario.id, datos)
        if (usuario.id === sesion.id) await refrescarSesion()
        navegar(`/admin/usuarios/${usuario.id}`)
      } else {
        const nuevo = await usuarioService.crearUsuario(datos)
        navegar(`/admin/usuarios/${nuevo.id}`)
      }
    } catch (error) {
      // 400 (datos inválidos), 409 (correo repetido) o 403 (sin permiso).
      const detalles = Object.values(error.detalles ?? {})
      setErrorGuardar(detalles.length > 0 ? detalles.join(' ') : error.message)
      setGuardando(false)
    }
  }

  return (
    <PlantillaAdmin
      titulo={usuario ? `Editar: ${usuario.nombre} ${usuario.apellidos}` : id ? 'Editar usuario' : 'Nuevo usuario'}
      acciones={
        <Link to="/admin/usuarios" className="btn btn-outline-vsm btn-sm">
          ← Volver
        </Link>
      }
    >
      {errorGuardar && (
        <Alert variant="danger" role="alert">
          {errorGuardar}
        </Alert>
      )}
      <Card className="tarjeta-formulario">
        <Card.Body className="p-4">
          {cargando ? (
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Cargando usuario...</span>
            </Spinner>
          ) : (
            <FormularioUsuario usuario={usuario} onGuardar={guardar} guardando={guardando} />
          )}
        </Card.Body>
      </Card>
    </PlantillaAdmin>
  )
}

export default AdminUsuarioFormulario
