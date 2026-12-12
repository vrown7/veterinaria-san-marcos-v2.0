// Organismo: mapa interactivo de la clínica en Rancagua con las indicaciones para llegar.
// Es un mapa de OpenStreetMap incrustado: se puede mover y acercar, y no necesita librerías.
import { Card, Col, Row } from 'react-bootstrap'

// Ubicación de la clínica (centro de Rancagua).
const LATITUD = -34.1703
const LONGITUD = -70.7406
const MARGEN = 0.006
const caja = [LONGITUD - MARGEN, LATITUD - MARGEN / 2, LONGITUD + MARGEN, LATITUD + MARGEN / 2].join(',')
const MAPA = `https://www.openstreetmap.org/export/embed.html?bbox=${caja}&layer=mapnik&marker=${LATITUD},${LONGITUD}`
const ENLACE = `https://www.openstreetmap.org/?mlat=${LATITUD}&mlon=${LONGITUD}#map=17/${LATITUD}/${LONGITUD}`
// Indicaciones desde la ubicación actual: el mapa usa la ubicación del teléfono o computador como origen.
const INDICACIONES = `https://www.google.com/maps/dir/?api=1&destination=${LATITUD},${LONGITUD}`

function MapaClinica() {
  return (
    <Row className="g-4 align-items-stretch">
      <Col xs={12} lg={7}>
        <div className="ratio ratio-4x3 mapa-clinica">
          <iframe title="Mapa de la Veterinaria San Marcos en Rancagua" src={MAPA} loading="lazy" />
        </div>
        <a href={ENLACE} target="_blank" rel="noreferrer" className="small d-inline-block mt-2">
          Abrir el mapa en una pestaña nueva
        </a>
      </Col>
      <Col xs={12} lg={5}>
        <Card className="tarjeta-formulario h-100">
          <Card.Body>
            <h3 className="fs-5">Cómo llegar</h3>
            <address className="mb-3">
              Av. Libertador Bernardo O'Higgins 1234, Rancagua
              <br />
              Región del Libertador Gral. Bernardo O'Higgins
            </address>
            <ul className="ps-3">
              <li>Estamos en la Alameda (Av. Libertador Bernardo O'Higgins), en el centro de Rancagua.</li>
              <li>En bus: los recorridos que pasan por la Alameda te dejan cerca.</li>
              <li>Con el botón de abajo el mapa te muestra la ruta desde donde estás.</li>
            </ul>
            <a href={INDICACIONES} target="_blank" rel="noreferrer" className="btn btn-vsm mb-3">
              Cómo llegar desde mi ubicación
            </a>
            <p className="mb-0">
              <strong>Horario:</strong> lunes a sábado de 09:00 a 13:00 y de 15:00 a 19:00. Urgencias fuera de horario con recargo.
            </p>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  )
}

export default MapaClinica
