// Organismo: ficha clínica de una mascota: datos, vacunas con su vencimiento y atenciones.
// La usan el dueño (solo lectura) y el personal.
import { Card, Col, Row, Table } from 'react-bootstrap'
import EtiquetaVacuna from '../atoms/EtiquetaVacuna'
import { formatearFecha } from '../../utils/agenda'
import { calcularEdad, textoVencimiento } from '../../utils/fichas'

function FichaClinica(props) {
  const { mascota, atenciones, vacunas } = props.historial
  return (
    <Row className="g-4">
      <Col xs={12} lg={5}>
        <Card className="tarjeta-formulario h-100">
          <Card.Body>
            <h2 className="fs-5">Datos del paciente</h2>
            <dl className="detalle__datos mb-0">
              <dt>Nombre</dt>
              <dd>{mascota.nombre}</dd>
              <dt>Especie</dt>
              <dd>
                {mascota.especie} {mascota.raza && `· ${mascota.raza}`} · {mascota.sexo}
              </dd>
              {mascota.fechaNacimiento && (
                <>
                  <dt>Nacimiento</dt>
                  <dd>
                    {formatearFecha(mascota.fechaNacimiento)} ({calcularEdad(mascota.fechaNacimiento)})
                  </dd>
                </>
              )}
              <dt>Peso</dt>
              <dd>{mascota.peso ? `${mascota.peso} kg` : 'Sin registro'}</dd>
              <dt>Dueño</dt>
              <dd>{mascota.dueno}</dd>
              {mascota.observaciones && (
                <>
                  <dt>Observaciones</dt>
                  <dd>{mascota.observaciones}</dd>
                </>
              )}
            </dl>
          </Card.Body>
        </Card>
      </Col>
      <Col xs={12} lg={7}>
        <Card className="tarjeta-formulario h-100">
          <Card.Body>
            <h2 className="fs-5">Vacunas</h2>
            {vacunas.length === 0 ? (
              <p className="text-muted mb-0">Sin vacunas registradas.</p>
            ) : (
              <Table responsive className="tabla-vsm align-middle mb-0">
                <thead>
                  <tr>
                    <th>Vacuna</th>
                    <th>Aplicada</th>
                    <th>Vence</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {vacunas.map((v) => (
                    <tr key={v.id}>
                      <td className="fw-semibold">{v.nombre}</td>
                      <td>{formatearFecha(v.fechaAplicacion)}</td>
                      <td>
                        {formatearFecha(v.fechaVencimiento)}
                        <div className="text-muted small">{textoVencimiento(v.diasParaVencer)}</div>
                      </td>
                      <td>
                        <EtiquetaVacuna diasParaVencer={v.diasParaVencer} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card.Body>
        </Card>
      </Col>
      <Col xs={12}>
        <Card className="tarjeta-formulario">
          <Card.Body>
            <h2 className="fs-5">Historial clínico</h2>
            {atenciones.length === 0 && <p className="text-muted mb-0">Todavía no hay atenciones registradas.</p>}
            {atenciones.map((a) => (
              <article key={a.id} className="border-start border-3 ps-3 mb-4 historial-atencion">
                <h3 className="fs-6 mb-1">
                  {formatearFecha(a.fecha)} · {a.motivo}
                </h3>
                <p className="text-muted small mb-2">Registrado por {a.registradoPor}</p>
                <dl className="detalle__datos mb-0">
                  <dt>Diagnóstico</dt>
                  <dd>{a.diagnostico}</dd>
                  {a.tratamiento && (
                    <>
                      <dt>Tratamiento</dt>
                      <dd>{a.tratamiento}</dd>
                    </>
                  )}
                  {a.medicamentos && (
                    <>
                      <dt>Medicamentos</dt>
                      <dd>{a.medicamentos}</dd>
                    </>
                  )}
                  {a.peso && (
                    <>
                      <dt>Peso</dt>
                      <dd>{a.peso} kg</dd>
                    </>
                  )}
                  {a.proximoControl && (
                    <>
                      <dt>Próximo control</dt>
                      <dd>{formatearFecha(a.proximoControl)}</dd>
                    </>
                  )}
                </dl>
              </article>
            ))}
          </Card.Body>
        </Card>
      </Col>
    </Row>
  )
}

export default FichaClinica
