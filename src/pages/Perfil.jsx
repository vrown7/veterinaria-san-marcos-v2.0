// Página: perfil del usuario con sesión (cualquier rol). Muestra sus datos y le permite
// editarlos con PUT /usuarios/{id}. El rol no se puede cambiar desde aquí: el backend
// responde 403 si alguien que no es Administrador intenta cambiarlo.
import { useState } from 'react'
import { Alert, Card, Col, Container, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import PlantillaPublica from '../components/templates/PlantillaPublica'
import FormularioUsuario from '../components/organisms/FormularioUsuario'
import Boton from '../components/atoms/Boton'
import { useAuth } from '../context/AuthContext'
import { actualizarUsuario } from '../services/usuarioService'
import { formatearFecha } from '../utils/agenda'

function Perfil() {
  const { usuario, refrescarSesion } = useAuth()
  const [editando, setEditando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })

  async function guardar(datos) {
    setGuardando(true)
    try {
      await actualizarUsuario(usuario.id, datos)
      await refrescarSesion() // vuelve a pedir /auth/me para mostrar los datos nuevos
      setMensaje({ tipo: 'success', texto: 'Tus datos quedaron actualizados.' })
      setEditando(false)
    } catch (e) {
      const detalles = Object.values(e.detalles ?? {})
      setMensaje({ tipo: 'danger', texto: detalles.length ? detalles.join(' ') : e.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <PlantillaPublica>
      <Container as="section" className="py-5">
        <h1 className="seccion__titulo">Mi perfil</h1>
        {mensaje.texto && (
          <Alert variant={mensaje.tipo} dismissible onClose={() => setMensaje({ tipo: '', texto: '' })}>
            {mensaje.texto}
          </Alert>
        )}
        <Row className="g-4">
          <Col xs={12} lg={editando ? 5 : 8}>
            <Card className="tarjeta-formulario">
              <Card.Body>
                <dl className="detalle__datos mt-0">
                  <dt>Nombre</dt>
                  <dd>
                    {usuario.nombre} {usuario.apellidos}
                  </dd>
                  <dt>RUN</dt>
                  <dd>{usuario.run}</dd>
                  <dt>Correo</dt>
                  <dd>{usuario.correo}</dd>
                  <dt>Rol</dt>
                  <dd>{usuario.rol}</dd>
                  {usuario.fechaNacimiento && (
                    <>
                      <dt>Nacimiento</dt>
                      <dd>{formatearFecha(usuario.fechaNacimiento)}</dd>
                    </>
                  )}
                  <dt>Dirección</dt>
                  <dd>
                    {usuario.direccion}, {usuario.comuna}
                  </dd>
                </dl>
                <div className="d-flex gap-2 flex-wrap">
                  {!editando && <Boton texto="Editar mis datos" onClick={() => setEditando(true)} />}
                  {usuario.rol === 'Dueño de mascota' && (
                    <Link to="/mis-mascotas" className="btn btn-outline-vsm">
                      Mis mascotas
                    </Link>
                  )}
                  <Link to="/salir" className="btn btn-outline-secondary">
                    Cerrar sesión
                  </Link>
                </div>
              </Card.Body>
            </Card>
          </Col>
          {editando && (
            <Col xs={12} lg={7}>
              <Card className="tarjeta-formulario">
                <Card.Body>
                  <h2 className="fs-5">Editar mis datos</h2>
                  <FormularioUsuario usuario={usuario} perfil guardando={guardando} onGuardar={guardar} />
                  <Boton variante="link" className="px-0 mt-2" texto="Cancelar" onClick={() => setEditando(false)} />
                </Card.Body>
              </Card>
            </Col>
          )}
        </Row>
      </Container>
    </PlantillaPublica>
  )
}

export default Perfil
