// Organismo: datos del dueño, la mascota, el motivo y la fecha de la cita (checkout).
// Si hay sesión iniciada, los datos de la persona se completan solos. La mascota se elige
// entre las que el dueño registró, y los horarios ya confirmados aparecen como ocupados.
import { useEffect, useState } from 'react'
import { Col, Form, Row } from 'react-bootstrap'
import Boton from '../atoms/Boton'
import CampoFormulario from '../molecules/CampoFormulario'
import CampoSelector from '../molecules/CampoSelector'
import SelectorFechaHora from '../molecules/SelectorFechaHora'
import { useFormulario } from '../../hooks/useFormulario'
import { validarSolicitudCita } from '../../utils/validaciones'
import { obtenerDisponibilidad } from '../../services/citaService'

function FormularioSolicitudCita(props) {
  const usuario = props.usuario
  const mascotas = props.mascotas || []
  const { valores, errores, manejarCambio, manejarSalida, validarTodo } = useFormulario(
    {
      nombre: usuario?.nombre ?? '',
      apellidos: usuario?.apellidos ?? '',
      correo: usuario?.correo ?? '',
      telefono: '',
      mascotaId: mascotas.length === 1 ? String(mascotas[0].id) : '',
      motivo: '',
      fecha: '',
      hora: '',
      comentario: '',
    },
    validarSolicitudCita,
  )
  const [ocupadas, setOcupadas] = useState([])

  // Cada vez que cambia la fecha se consulta a la API qué horarios ya están confirmados.
  useEffect(() => {
    if (!valores.fecha) return
    obtenerDisponibilidad(valores.fecha)
      .then((horarios) => setOcupadas(horarios.filter((h) => !h.disponible).map((h) => h.hora)))
      .catch(() => setOcupadas([]))
  }, [valores.fecha])

  function manejarEnvio(evento) {
    evento.preventDefault()
    if (validarTodo()) props.onConfirmar({ ...valores, mascotaId: Number(valores.mascotaId) })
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
      <h2 className="fs-5 mb-3">Tus datos</h2>
      <Row>
        <Col xs={12} md={6}>
          <CampoFormulario id="solicitud-nombre" etiqueta="Nombre" autoComplete="given-name" {...campo('nombre')} />
        </Col>
        <Col xs={12} md={6}>
          <CampoFormulario id="solicitud-apellidos" etiqueta="Apellidos" autoComplete="family-name" {...campo('apellidos')} />
        </Col>
        <Col xs={12} md={7}>
          <CampoFormulario id="solicitud-correo" etiqueta="Correo electrónico" type="email" autoComplete="email" {...campo('correo')} />
        </Col>
        <Col xs={12} md={5}>
          <CampoFormulario id="solicitud-telefono" etiqueta="Celular" type="tel" placeholder="912345678" autoComplete="tel" {...campo('telefono')} />
        </Col>
      </Row>

      <h2 className="fs-5 mb-3 mt-2">Tu mascota y el motivo</h2>
      <Row>
        <Col xs={12} md={5}>
          <CampoSelector
            id="solicitud-mascota"
            etiqueta="Mascota"
            textoInicial="Selecciona tu mascota"
            opciones={mascotas.map((m) => ({ valor: String(m.id), texto: `${m.nombre} (${m.especie})` }))}
            {...campo('mascotaId')}
          />
        </Col>
        <Col xs={12} md={7}>
          <CampoFormulario
            id="solicitud-motivo"
            etiqueta="Motivo de la cita"
            placeholder="Ej. vacuna anual, control, vómitos"
            maxLength={200}
            {...campo('motivo')}
          />
        </Col>
      </Row>

      <h2 className="fs-5 mb-3 mt-2">Fecha y hora de la atención</h2>
      <SelectorFechaHora
        fecha={valores.fecha}
        hora={valores.hora}
        ocupadas={ocupadas}
        errores={errores}
        onChange={manejarCambio}
        onBlur={manejarSalida}
        prefijo="solicitud"
      />
      <CampoFormulario
        id="solicitud-comentario"
        etiqueta="Comentario (opcional)"
        as="textarea"
        rows={3}
        maxLength={300}
        {...campo('comentario')}
      />
      <div className="d-grid">
        <Boton tipo="submit" texto="Confirmar solicitud de cita" size="lg" disabled={props.deshabilitado || false} />
      </div>
    </Form>
  )
}

export default FormularioSolicitudCita
