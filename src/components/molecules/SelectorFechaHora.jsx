// Molécula: fecha y hora de la cita, con los horarios de atención de la clínica.
// "ocupadas" son las horas que ya tienen una cita confirmada: se muestran sin poder elegirse.
import { Col, Row } from 'react-bootstrap'
import CampoFormulario from './CampoFormulario'
import CampoSelector from './CampoSelector'
import { HORARIOS, fechaMinimaCita } from '../../utils/agenda'

function SelectorFechaHora(props) {
  const errores = props.errores || {}
  const prefijo = props.prefijo || 'cita'
  const ocupadas = props.ocupadas || []
  const opciones = HORARIOS.map((hora) =>
    ocupadas.includes(hora) ? { valor: hora, texto: `${hora} (ocupado)`, deshabilitada: true } : hora,
  )
  return (
    <Row>
      <Col xs={12} md={6}>
        <CampoFormulario
          id={`${prefijo}-fecha`}
          name="fecha"
          etiqueta="Fecha"
          type="date"
          min={fechaMinimaCita()}
          value={props.fecha}
          onChange={props.onChange}
          onBlur={props.onBlur}
          error={errores.fecha}
          ayuda="Lunes a sábado."
        />
      </Col>
      <Col xs={12} md={6}>
        <CampoSelector
          id={`${prefijo}-hora`}
          name="hora"
          etiqueta="Hora"
          textoInicial="Selecciona un horario"
          opciones={opciones}
          value={props.hora}
          onChange={props.onChange}
          onBlur={props.onBlur}
          error={errores.hora}
        />
      </Col>
    </Row>
  )
}

export default SelectorFechaHora
