// Página admin: listado de usuarios (mostrar, editar, desactivar), leído desde la API.
import { useEffect, useState } from 'react'
import { Alert, Badge, Card, Spinner, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import PlantillaAdmin from '../../components/templates/PlantillaAdmin'
import Boton from '../../components/atoms/Boton'
import { useAuth } from '../../context/AuthContext'
import * as usuarioService from '../../services/usuarioService'

const COLOR_ROL = { Administrador: 'dark', Recepcionista: 'info', 'Dueño de mascota': 'light' }

function AdminUsuarios() {
  const { usuario: sesion } = useAuth()
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })

  useEffect(() => {
    usuarioService
      .listarUsuarios()
      .then(setUsuarios)
      .catch((error) => setMensaje({ tipo: 'danger', texto: error.message }))
      .finally(() => setCargando(false))
  }, [])

  async function desactivar(u) {
    try {
      await usuarioService.desactivarUsuario(u.id)
      setMensaje({ tipo: 'success', texto: `Se desactivó a ${u.nombre} ${u.apellidos}. Ya no puede iniciar sesión.` })
      setUsuarios(await usuarioService.listarUsuarios())
    } catch (error) {
      setMensaje({ tipo: 'danger', texto: error.message })
    }
  }

  return (
    <PlantillaAdmin
      titulo="Usuarios"
      acciones={
        <Link to="/admin/usuarios/nuevo" className="btn btn-vsm">
          + Nuevo usuario
        </Link>
      }
    >
      {mensaje.texto && (
        <Alert variant={mensaje.tipo} dismissible onClose={() => setMensaje({ tipo: '', texto: '' })}>
          {mensaje.texto}
        </Alert>
      )}
      <Card className="tarjeta-formulario">
        <Card.Body>
          {cargando ? (
            <div className="text-center py-4">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Cargando usuarios...</span>
              </Spinner>
            </div>
          ) : (
            <Table responsive hover className="tabla-vsm align-middle mb-0">
              <thead>
                <tr>
                  <th>RUN</th>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td>{u.run}</td>
                    <td>
                      {u.nombre} {u.apellidos}
                    </td>
                    <td>{u.correo}</td>
                    <td>
                      <Badge bg={COLOR_ROL[u.rol]} text={u.rol === 'Dueño de mascota' ? 'dark' : undefined}>
                        {u.rol}
                      </Badge>
                    </td>
                    <td>{u.activo ? 'Activo' : <span className="text-muted">Inactivo</span>}</td>
                    <td className="text-end text-nowrap">
                      <Link to={`/admin/usuarios/${u.id}`} className="btn btn-sm btn-outline-vsm me-1">
                        Ver
                      </Link>
                      <Link to={`/admin/usuarios/${u.id}/editar`} className="btn btn-sm btn-outline-vsm me-1">
                        Editar
                      </Link>
                      {/* No se puede desactivar a uno mismo (el backend también lo impide) */}
                      {u.activo && u.id !== sesion.id && (
                        <Boton size="sm" variante="outline-danger" texto="Desactivar" onClick={() => desactivar(u)} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </PlantillaAdmin>
  )
}

export default AdminUsuarios
