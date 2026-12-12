// Página admin: ítems críticos de disponibilidad de atención. Los calcula el backend
// (GET /reportes/criticos): servicios con pocos cupos y días con la agenda casi llena.
import { useEffect, useState } from 'react'
import { Alert, Badge, Card, Col, ProgressBar, Row, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import PlantillaAdmin from '../../components/templates/PlantillaAdmin'
import Cargando from '../../components/atoms/Cargando'
import { itemsCriticos } from '../../services/reporteService'
import { formatearFecha } from '../../utils/agenda'

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const nombreDia = (fecha) => DIAS[new Date(`${fecha}T00:00:00`).getDay()]

function AdminCriticos() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    itemsCriticos()
      .then(setDatos)
      .catch((e) => setError(e.message))
  }, [])

  return (
    <PlantillaAdmin titulo="Ítems críticos">
      {error && <Alert variant="danger">{error}</Alert>}
      {!error && !datos && <Cargando texto="Calculando disponibilidad..." />}
      {datos && (
        <Row className="g-4">
          <Col xs={12} xl={6}>
            <Card className="tarjeta-formulario h-100">
              <Card.Body>
                <h2 className="fs-5">Agenda de los próximos días</h2>
                <p className="text-muted small">
                  Un día es crítico cuando le quedan {datos.umbralHorariosLibres} horarios libres o menos.
                </p>
                {datos.agenda.map((dia) => (
                  <div key={dia.fecha} className="mb-3">
                    <div className="d-flex justify-content-between small">
                      <span>
                        <span className="text-capitalize">{nombreDia(dia.fecha)}</span> {formatearFecha(dia.fecha)}{' '}
                        {dia.critico && <Badge bg="danger">Crítico</Badge>}
                      </span>
                      <span>
                        {dia.horariosLibres} de {dia.horariosTotales} libres
                      </span>
                    </div>
                    <ProgressBar
                      now={((dia.horariosTotales - dia.horariosLibres) / dia.horariosTotales) * 100}
                      variant={dia.critico ? 'danger' : 'success'}
                      aria-label={`Ocupación del ${formatearFecha(dia.fecha)}`}
                    />
                  </div>
                ))}
              </Card.Body>
            </Card>
          </Col>
          <Col xs={12} xl={6}>
            <Card className="tarjeta-formulario h-100">
              <Card.Body>
                <h2 className="fs-5">Servicios con pocos cupos</h2>
                {datos.servicios.length === 0 ? (
                  <p className="text-muted mb-0">Todos los servicios tienen cupos suficientes.</p>
                ) : (
                  <Table responsive className="tabla-vsm align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Servicio</th>
                        <th className="text-center">Cupos</th>
                        <th className="text-center">Mínimo</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {datos.servicios.map((s) => (
                        <tr key={s.id}>
                          <td>
                            <span className="fw-semibold">{s.nombre}</span>
                            <div className="text-muted small">{s.categoria}</div>
                          </td>
                          <td className="text-center">
                            <Badge bg={s.stock === 0 ? 'danger' : 'warning'} text={s.stock === 0 ? undefined : 'dark'}>
                              {s.stock}
                            </Badge>
                          </td>
                          <td className="text-center">{s.stockCritico}</td>
                          <td className="text-end">
                            <Link to={`/admin/servicios/${s.id}`} className="small">
                              Ver
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </PlantillaAdmin>
  )
}

export default AdminCriticos
