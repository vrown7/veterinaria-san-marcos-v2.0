// Organismo: registro clínico de una consulta (lo usa el personal, también desde una tablet).
// Si la atención viene de una cita confirmada, al guardarla la cita queda "Atendida".
import { useState } from 'react'
import { Col, Form, Row } from 'react-bootstrap'
import Boton from '../atoms/Boton'
import CampoFormulario from '../molecules/CampoFormulario'
import CampoSelector from '../molecules/CampoSelector'
import { useFormulario } from '../../hooks/useFormulario'
import { validarAtencion } from '../../utils/validaciones'
import { aTextoFecha, formatearFecha } from '../../utils/agenda'

function FormularioAtencion(props) {
  const citas = props.citas || []
  // Fecha de hoy, calculada una sola vez al abrir el formulario.
  const [hoy] = useState(() => aTextoFecha(new Date()))
  const { valores, errores, manejarCambio, manejarSalida, validarTodo } = useFormulario(
    {
      citaId: props.citaInicial ? String(props.citaInicial) : '',
      fecha: hoy,
      motivo: citas.find((c) => c.id === props.citaInicial)?.motivo ?? '',
      diagnostico: '',
      tratamiento: '',
      medicamentos: '',
      peso: '',
      proximoControl: '',
      vacunaNombre: '',
      vacunaVencimiento: '',
    },
    validarAtencion,
  )

  function manejarEnvio(evento) {
    evento.preventDefault()
    if (!validarTodo()) return
    props.onGuardar({
      citaId: valores.citaId ? Number(valores.citaId) : undefined,
      fecha: valores.fecha,
      motivo: valores.motivo.trim(),
      diagnostico: valores.diagnostico.trim(),
      tratamiento: valores.tratamiento.trim(),
      medicamentos: valores.medicamentos.trim(),
      peso: valores.peso === '' ? undefined : Number(valores.peso),
      proximoControl: valores.proximoControl || undefined,
      vacunas: valores.vacunaNombre.trim()
        ? [{ nombre: valores.vacunaNombre.trim(), fechaVencimiento: valores.vacunaVencimiento }]
        : [],
    })
  }

  const campo = (nombre) => ({
    name: nombre,
    value: valores[nombre],
    onChange: manejarCambio,
    onBlur: manejarSalida,
    error: errores[nombre],
  })

  return (
    <Form noValidate onSubmit={manejarEnvio}>
      <Row>
        <Col xs={12} md={8}>
          <CampoSelector
            id="atencion-cita"
            etiqueta="Cita confirmada (opcional)"
            textoInicial="Atención sin cita"
            opciones={citas.map((c) => ({ valor: String(c.id), texto: `${c.numero} · ${formatearFecha(c.fecha)} ${c.hora}` }))}
            {...campo('citaId')}
          />
        </Col>
        <Col xs={12} md={4}>
          <CampoFormulario id="atencion-fecha" etiqueta="Fecha" type="date" max={hoy} {...campo('fecha')} />
        </Col>
      </Row>
      <CampoFormulario id="atencion-motivo" etiqueta="Motivo" maxLength={200} {...campo('motivo')} />
      <CampoFormulario id="atencion-diagnostico" etiqueta="Diagnóstico" as="textarea" rows={2} maxLength={500} {...campo('diagnostico')} />
      <Row>
        <Col xs={12} md={6}>
          <CampoFormulario id="atencion-tratamiento" etiqueta="Tratamiento" as="textarea" rows={2} maxLength={500} {...campo('tratamiento')} />
        </Col>
        <Col xs={12} md={6}>
          <CampoFormulario
            id="atencion-medicamentos"
            etiqueta="Medicamentos"
            as="textarea"
            rows={2}
            maxLength={300}
            placeholder="Ej. Meloxicam 1mg, 1 comp. cada 24 h por 5 días"
            {...campo('medicamentos')}
          />
        </Col>
        <Col xs={6} md={3}>
          <CampoFormulario id="atencion-peso" etiqueta="Peso (kg)" type="number" step="0.1" min="0" {...campo('peso')} />
        </Col>
        <Col xs={6} md={3}>
          <CampoFormulario id="atencion-control" etiqueta="Próximo control" type="date" {...campo('proximoControl')} />
        </Col>
        <Col xs={12} md={6}>
          <fieldset className="border rounded p-2 mb-3">
            <legend className="fs-6 float-none w-auto px-1 mb-0">Vacuna aplicada (opcional)</legend>
            <Row>
              <Col xs={7}>
                <CampoFormulario id="atencion-vacuna" etiqueta="Nombre" placeholder="Nobivac Rabies" {...campo('vacunaNombre')} />
              </Col>
              <Col xs={5}>
                <CampoFormulario id="atencion-vencimiento" etiqueta="Vence" type="date" {...campo('vacunaVencimiento')} />
              </Col>
            </Row>
          </fieldset>
        </Col>
      </Row>
      <Boton tipo="submit" texto="Registrar atención" disabled={props.deshabilitado || false} />
    </Form>
  )
}

export default FormularioAtencion
