// Página admin: un usuario con su historial de solicitudes de cita y sus mascotas.
// El historial se pide a la API filtrado por el usuario (GET /citas?usuarioId=...).
import { useEffect, useState } from 'react'
import { Card, Spinner } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import PlantillaAdmin from '../../components/templates/PlantillaAdmin'
import TablaCitas from '../../components/organisms/TablaCitas'
import Precio from '../../components/atoms/Precio'
import { obtenerUsuario } from '../../services/usuarioService'
import { listarCitas } from '../../services/citaService'
import { listarMascotas } from '../../services/mascotaService'

function AdminUsuarioDetalle() {
  const { id } = useParams()
  const [usuario, setUsuario] = useState(null)
  const [historial, setHistorial] = useState([])
  const [mascotas, setMascotas] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    obtenerUsuario(id)
      .then(setUsuario)
      .catch((e) => setError(e.estado === 404 ? 'Usuario no encontrado' : e.message))
    listarCitas({ usuarioId: id })
      .then(setHistorial)
      .catch(() => setHistorial([]))
    listarMascotas(id)
      .then(setMascotas)
      .catch(() => setMascotas([]))
  }, [id])

  if (error) {
    return (
      <PlantillaAdmin titulo={error}>
        <Link to="/admin/usuarios">Volver a usuarios</Link>
      </PlantillaAdmin>
    )
  }
  if (!usuario) {
    return (
      <PlantillaAdmin titulo="Detalle de usuario">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando usuario...</span>
        </Spinner>
      </PlantillaAdmin>
    )
  }

  const totalConfirmado = historial.filter((c) => c.estado === 'Confirmada').reduce((suma, c) => suma + c.total, 0)

  return (
    <PlantillaAdmin
      titulo={`${usuario.nombre} ${usuario.apellidos}`}
      acciones={
        <div className="d-flex gap-2">
          <Link to="/admin/usuarios" className="btn btn-outline-vsm btn-sm">
            ← Volver
          </Link>
          <Link to={`/admin/usuarios/${usuario.id}/editar`} className="btn btn-vsm btn-sm">
            Editar
          </Link>
        </div>
      }
    >
      <Card className="tarjeta-formulario mb-4">
        <Card.Body>
          <dl className="detalle__datos my-0">
            <dt>RUN</dt>
            <dd>{usuario.run}</dd>
            <dt>Correo</dt>
            <dd>{usuario.correo}</dd>
            <dt>Rol</dt>
            <dd>{usuario.rol}</dd>
            <dt>Estado</dt>
            <dd>{usuario.activo ? 'Activo' : 'Inactivo'}</dd>
            <dt>Dirección</dt>
            <dd>
              {usuario.direccion}, {usuario.comuna}
            </dd>
            <dt>Región</dt>
            <dd>{usuario.region}</dd>
            {mascotas.length > 0 && (
              <>
                <dt>Mascotas</dt>
                <dd>
                  {mascotas.map((m, i) => (
                    <span key={m.id}>
                      {i > 0 && ', '}
                      <Link to={`/admin/pacientes/${m.id}`}>{m.nombre}</Link>
                    </span>
                  ))}
                </dd>
              </>
            )}
          </dl>
        </Card.Body>
      </Card>
      <Card className="tarjeta-formulario">
        <Card.Body>
          <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2 mb-3">
            <h2 className="fs-5 mb-0">Historial de solicitudes ({historial.length})</h2>
            <span className="small text-muted">
              Total confirmado: <Precio valor={totalConfirmado} />
            </span>
          </div>
          <TablaCitas citas={historial} mostrarDueno={false} />
        </Card.Body>
      </Card>
    </PlantillaAdmin>
  )
}

export default AdminUsuarioDetalle
