// Página: comprobante de una cita del dueño. Se puede volver a consultar e imprimir.
// Los datos vienen de GET /citas/{id}: el backend responde 403 si la cita es de otra persona.
import { useEffect, useState } from 'react'
import { Alert, Card, Col, Container, Row } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import PlantillaPublica from '../components/templates/PlantillaPublica'
import DetalleSolicitud from '../components/organisms/DetalleSolicitud'
import EtiquetaEstadoCita from '../components/atoms/EtiquetaEstadoCita'
import Boton from '../components/atoms/Boton'
import Cargando from '../components/atoms/Cargando'
import { obtenerCita } from '../services/citaService'
import { formatearFecha } from '../utils/agenda'

function MiCita() {
  const { id } = useParams()
  const [cita, setCita] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    obtenerCita(id)
      .then(setCita)
      .catch((e) => setError(e.message))
  }, [id])

  return (
    <PlantillaPublica>
      <Container as="section" className="py-5">
        <Row className="justify-content-center">
          <Col xs={12} lg={8}>
            <Link to="/mis-citas" className="small no-imprimir">
              ← Mis citas
            </Link>
            {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
            {!error && !cita && <Cargando texto="Cargando comprobante..." />}
            {cita && (
              <Card className="tarjeta-formulario comprobante mt-2">
                <Card.Body className="p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <p className="text-muted small mb-0">Veterinaria San Marcos · Comprobante de cita</p>
                      <h1 className="fs-3 mb-0">{cita.numero}</h1>
                    </div>
                    <EtiquetaEstadoCita estado={cita.estado} />
                  </div>
                  <dl className="detalle__datos">
                    <dt>Mascota</dt>
                    <dd>
                      {cita.mascota} ({cita.especie})
                    </dd>
                    <dt>Motivo</dt>
                    <dd>{cita.motivo || '—'}</dd>
                    <dt>Fecha y hora</dt>
                    <dd>
                      {formatearFecha(cita.fecha)} a las {cita.hora}
                    </dd>
                    {cita.propuesta && (
                      <>
                        <dt>Horario propuesto</dt>
                        <dd>
                          {formatearFecha(cita.propuesta.fecha)} a las {cita.propuesta.hora}
                        </dd>
                      </>
                    )}
                    <dt>A nombre de</dt>
                    <dd>
                      {cita.nombre} {cita.apellidos} · {cita.correo} · {cita.telefono}
                    </dd>
                    <dt>Solicitada el</dt>
                    <dd>{new Date(cita.fechaCreacion).toLocaleString('es-CL')}</dd>
                  </dl>
                  <DetalleSolicitud items={cita.items} />
                  <div className="d-flex gap-2 flex-wrap mt-4 no-imprimir">
                    <Boton texto="Imprimir comprobante" onClick={() => window.print()} />
                    {cita.mascotaId && (
                      <Link to={`/mis-mascotas/${cita.mascotaId}`} className="btn btn-outline-vsm">
                        Ver ficha de {cita.mascota}
                      </Link>
                    )}
                  </div>
                </Card.Body>
              </Card>
            )}
          </Col>
        </Row>
      </Container>
    </PlantillaPublica>
  )
}

export default MiCita
