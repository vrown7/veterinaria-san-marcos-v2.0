// Página admin: reportes de atención por período. Los calcula el backend con los datos
// guardados (GET /reportes/atenciones): atenciones, citas por estado, pacientes nuevos
// y servicios más solicitados.
import { useEffect, useState } from 'react'
import { Alert, Card, Col, Form, ProgressBar, Row, Table } from 'react-bootstrap'
import PlantillaAdmin from '../../components/templates/PlantillaAdmin'
import TarjetaResumen from '../../components/molecules/TarjetaResumen'
import EtiquetaEstadoCita from '../../components/atoms/EtiquetaEstadoCita'
import Cargando from '../../components/atoms/Cargando'
import { reporteAtenciones } from '../../services/reporteService'
import { aTextoFecha, formatearFecha } from '../../utils/agenda'

// Período inicial: el mes actual completo.
const hoy = new Date()
const inicioMes = aTextoFecha(new Date(hoy.getFullYear(), hoy.getMonth(), 1))
const finMes = aTextoFecha(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0))

function AdminReportes() {
  const [periodo, setPeriodo] = useState({ desde: inicioMes, hasta: finMes })
  const [reporte, setReporte] = useState(null)
  const [error, setError] = useState('')

  // Cada vez que cambia el período se pide el reporte a la API.
  useEffect(() => {
    if (!periodo.desde || !periodo.hasta) return
    reporteAtenciones(periodo.desde, periodo.hasta)
      .then((datos) => {
        setReporte(datos)
        setError('')
      })
      .catch((e) => setError(e.message))
  }, [periodo])

  const cambiar = (e) => setPeriodo({ ...periodo, [e.target.name]: e.target.value })
  const maximo = Math.max(1, ...(reporte?.serviciosMasSolicitados.map((s) => s.cantidad) ?? []))
  const totalCitas = reporte?.citasPorEstado.reduce((suma, e) => suma + e.total, 0) ?? 0

  return (
    <PlantillaAdmin
      titulo="Reportes de atención"
      acciones={
        <Form className="d-flex gap-2 align-items-end flex-wrap" onSubmit={(e) => e.preventDefault()}>
          <Form.Group controlId="reporte-desde">
            <Form.Label className="small mb-0">Desde</Form.Label>
            <Form.Control type="date" name="desde" value={periodo.desde} max={periodo.hasta} onChange={cambiar} />
          </Form.Group>
          <Form.Group controlId="reporte-hasta">
            <Form.Label className="small mb-0">Hasta</Form.Label>
            <Form.Control type="date" name="hasta" value={periodo.hasta} min={periodo.desde} onChange={cambiar} />
          </Form.Group>
        </Form>
      }
    >
      {error && <Alert variant="danger">{error}</Alert>}
      {!reporte && !error && <Cargando texto="Calculando el reporte..." />}
      {reporte && (
        <>
          <Row className="g-3 mb-4">
            <Col xs={12} md={4}>
              <TarjetaResumen titulo="Atenciones registradas" valor={reporte.totalAtenciones} detalle="en el período" />
            </Col>
            <Col xs={6} md={4}>
              <TarjetaResumen titulo="Pacientes nuevos" valor={reporte.pacientesNuevos.total} detalle="mascotas registradas" />
            </Col>
            <Col xs={6} md={4}>
              <TarjetaResumen titulo="Citas agendadas" valor={totalCitas} detalle="con fecha en el período" />
            </Col>
          </Row>
          <Row className="g-4">
            <Col xs={12} lg={5}>
              <Card className="tarjeta-formulario h-100">
                <Card.Body>
                  <h2 className="fs-5">Citas por estado</h2>
                  {reporte.citasPorEstado.length === 0 && <p className="text-muted mb-0">Sin citas en el período.</p>}
                  <Table className="tabla-vsm mb-0">
                    <tbody>
                      {reporte.citasPorEstado.map((e) => (
                        <tr key={e.estado}>
                          <td>
                            <EtiquetaEstadoCita estado={e.estado} />
                          </td>
                          <td className="text-end fw-semibold">{e.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} lg={7}>
              <Card className="tarjeta-formulario h-100">
                <Card.Body>
                  <h2 className="fs-5">Servicios más solicitados</h2>
                  {reporte.serviciosMasSolicitados.length === 0 && <p className="text-muted mb-0">Aún no hay datos.</p>}
                  {reporte.serviciosMasSolicitados.map((s) => (
                    <div key={s.servicioId} className="mb-3">
                      <div className="d-flex justify-content-between small">
                        <span>{s.nombre}</span>
                        <span>{s.cantidad}</span>
                      </div>
                      <ProgressBar now={(s.cantidad / maximo) * 100} className="barra-reporte" aria-label={s.nombre} />
                    </div>
                  ))}
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} lg={6}>
              <Card className="tarjeta-formulario h-100">
                <Card.Body>
                  <h2 className="fs-5">Atenciones por día</h2>
                  {reporte.atencionesPorDia.length === 0 && <p className="text-muted mb-0">Sin atenciones en el período.</p>}
                  <Table className="tabla-vsm mb-0">
                    <tbody>
                      {reporte.atencionesPorDia.map((d) => (
                        <tr key={d.fecha}>
                          <td>{formatearFecha(d.fecha)}</td>
                          <td className="text-end fw-semibold">{d.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} lg={6}>
              <Card className="tarjeta-formulario h-100">
                <Card.Body>
                  <h2 className="fs-5">Pacientes nuevos</h2>
                  {reporte.pacientesNuevos.total === 0 && <p className="text-muted mb-0">Sin pacientes nuevos en el período.</p>}
                  <Table responsive className="tabla-vsm mb-0">
                    <tbody>
                      {reporte.pacientesNuevos.mascotas.map((m) => (
                        <tr key={m.id}>
                          <td className="fw-semibold">{m.nombre}</td>
                          <td>{m.especie}</td>
                          <td className="text-muted small">{m.dueno}</td>
                          <td className="text-end small">{formatearFecha(m.fechaRegistro)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </PlantillaAdmin>
  )
}

export default AdminReportes
