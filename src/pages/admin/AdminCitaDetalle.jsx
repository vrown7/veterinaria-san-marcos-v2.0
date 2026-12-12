// Página admin: ficha (comprobante) de una solicitud de cita. La recepcionista la
// confirma, propone otro horario o la cancela; el Administrador además puede eliminarla.
// Cada acción llama a la API; si el horario ya está ocupado, el backend responde 409.
import { useState } from 'react'
import { Alert, Card, Col, Modal, Row } from 'react-bootstrap'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PlantillaAdmin from '../../components/templates/PlantillaAdmin'
import DetalleSolicitud from '../../components/organisms/DetalleSolicitud'
import EtiquetaEstadoCita from '../../components/atoms/EtiquetaEstadoCita'
import Boton from '../../components/atoms/Boton'
import SelectorFechaHora from '../../components/molecules/SelectorFechaHora'
import Cargando from '../../components/atoms/Cargando'
import { useAuth } from '../../context/AuthContext'
import { useCitas } from '../../context/CitasContext'
import { esDomingo, fechaMinimaCita, formatearFecha, HORARIOS } from '../../utils/agenda'

function AdminCitaDetalle() {
  const { id } = useParams()
  const { citas, cargando, cambiarEstado, proponerHorario, eliminar } = useCitas()
  const { usuario } = useAuth()
  const navegar = useNavigate()
  const [propuesta, setPropuesta] = useState({ fecha: '', hora: '' })
  const [errores, setErrores] = useState({})
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })
  const [enviando, setEnviando] = useState(false)
  const [confirmarEliminar, setConfirmarEliminar] = useState(false)
  const cita = citas.find((c) => c.id === Number(id))

  if (cargando) {
    return (
      <PlantillaAdmin titulo="Solicitud de cita">
        <Cargando texto="Cargando solicitud..." />
      </PlantillaAdmin>
    )
  }

  if (!cita) {
    return (
      <PlantillaAdmin titulo="Solicitud no encontrada">
        <Link to="/admin/citas">Volver a las solicitudes</Link>
      </PlantillaAdmin>
    )
  }

  // Ejecuta la acción en la API y muestra el resultado o el error que responde el backend.
  async function ejecutar(accion, textoExito) {
    setEnviando(true)
    try {
      await accion()
      setMensaje({ tipo: 'success', texto: textoExito })
    } catch (error) {
      setMensaje({ tipo: 'danger', texto: error.message })
    } finally {
      setEnviando(false)
    }
  }

  function cambiar(estado) {
    ejecutar(() => cambiarEstado(cita.id, estado), `La solicitud quedó ${estado.toLowerCase()}.`)
  }

  async function eliminarCita() {
    setConfirmarEliminar(false)
    try {
      await eliminar(cita.id)
      navegar('/admin/citas')
    } catch (error) {
      setMensaje({ tipo: 'danger', texto: error.message })
    }
  }

  function enviarPropuesta() {
    const encontrados = {}
    if (!propuesta.fecha || propuesta.fecha < fechaMinimaCita()) encontrados.fecha = 'Elige una fecha desde mañana.'
    else if (esDomingo(propuesta.fecha)) encontrados.fecha = 'Los domingos la clínica no atiende.'
    if (!HORARIOS.includes(propuesta.hora)) encontrados.hora = 'Selecciona un horario.'
    setErrores(encontrados)
    if (Object.keys(encontrados).length) return
    ejecutar(() => proponerHorario(cita.id, propuesta.fecha, propuesta.hora), 'Se envió la propuesta de horario al dueño.')
  }

  const editable = cita.estado !== 'Cancelada' && cita.estado !== 'Atendida'

  return (
    <PlantillaAdmin
      titulo={`Solicitud ${cita.numero}`}
      acciones={
        <Link to="/admin/citas" className="btn btn-outline-vsm btn-sm">
          ← Volver
        </Link>
      }
    >
      {mensaje.texto && (
        <Alert variant={mensaje.tipo} dismissible onClose={() => setMensaje({ tipo: '', texto: '' })} role="alert">
          {mensaje.texto}
        </Alert>
      )}
      <Row className="g-4">
        <Col xs={12} xl={7}>
          <Card className="tarjeta-formulario comprobante">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <p className="text-muted small mb-0">Ficha de atención</p>
                  <h2 className="fs-4 mb-0">{cita.numero}</h2>
                </div>
                <EtiquetaEstadoCita estado={cita.estado} />
              </div>
              <dl className="detalle__datos">
                <dt>Dueño</dt>
                <dd>
                  {cita.nombre} {cita.apellidos}
                </dd>
                <dt>Contacto</dt>
                <dd>
                  {cita.correo} · {cita.telefono}
                </dd>
                <dt>Mascota</dt>
                <dd>
                  {cita.mascota} ({cita.especie})
                  {cita.mascotaId && (
                    <Link to={`/admin/pacientes/${cita.mascotaId}`} className="small ms-2">
                      Ver ficha
                    </Link>
                  )}
                </dd>
                <dt>Motivo</dt>
                <dd>{cita.motivo || '—'}</dd>
                <dt>Fecha y hora</dt>
                <dd>
                  {formatearFecha(cita.fecha)} a las {cita.hora}
                </dd>
                {cita.propuesta && (
                  <>
                    <dt>Propuesta</dt>
                    <dd>
                      {formatearFecha(cita.propuesta.fecha)} a las {cita.propuesta.hora} (esperando respuesta)
                    </dd>
                  </>
                )}
                {cita.comentario && (
                  <>
                    <dt>Comentario</dt>
                    <dd>{cita.comentario}</dd>
                  </>
                )}
              </dl>
              <DetalleSolicitud items={cita.items} />
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} xl={5}>
          <Card className="tarjeta-formulario">
            <Card.Body>
              <h2 className="fs-5">Acciones</h2>
              {cita.estado === 'Confirmada' && cita.mascotaId && (
                <Link to={`/admin/pacientes/${cita.mascotaId}?cita=${cita.id}`} className="btn btn-vsm mb-3">
                  Registrar atención en la ficha
                </Link>
              )}
              {!editable ? (
                <p className="text-muted mb-0">La solicitud está {cita.estado.toLowerCase()}.</p>
              ) : (
                <>
                  <div className="d-flex gap-2 flex-wrap mb-4">
                    {cita.estado !== 'Confirmada' && (
                      <Boton texto="Confirmar cita" disabled={enviando} onClick={() => cambiar('Confirmada')} />
                    )}
                    <Boton variante="outline-danger" texto="Cancelar cita" disabled={enviando} onClick={() => cambiar('Cancelada')} />
                  </div>
                  <h3 className="fs-6">Proponer otro horario</h3>
                  <SelectorFechaHora
                    fecha={propuesta.fecha}
                    hora={propuesta.hora}
                    errores={errores}
                    onChange={(e) => setPropuesta({ ...propuesta, [e.target.name]: e.target.value })}
                    prefijo="propuesta"
                  />
                  <Boton variante="outline-vsm" texto="Enviar propuesta" disabled={enviando} onClick={enviarPropuesta} />
                </>
              )}
              {usuario.rol === 'Administrador' && (
                <div className="border-top mt-4 pt-3">
                  <Boton size="sm" variante="outline-danger" texto="Eliminar solicitud" onClick={() => setConfirmarEliminar(true)} />
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Modal show={confirmarEliminar} onHide={() => setConfirmarEliminar(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Eliminar solicitud</Modal.Title>
        </Modal.Header>
        <Modal.Body>¿Seguro que quieres eliminar la solicitud {cita.numero}? Esta acción no se puede deshacer.</Modal.Body>
        <Modal.Footer>
          <Boton variante="secondary" texto="Volver" onClick={() => setConfirmarEliminar(false)} />
          <Boton variante="danger" texto="Sí, eliminar" onClick={eliminarCita} />
        </Modal.Footer>
      </Modal>
    </PlantillaAdmin>
  )
}

export default AdminCitaDetalle
