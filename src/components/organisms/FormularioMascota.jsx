// Organismo: formulario de una mascota (ficha del paciente). Crear y editar usan el mismo.
// El personal además elige el dueño ("duenos"); el dueño registra a su nombre.
import { useState } from 'react'
import { Col, Form, Row } from 'react-bootstrap'
import Boton from '../atoms/Boton'
import CampoFormulario from '../molecules/CampoFormulario'
import CampoSelector from '../molecules/CampoSelector'
import { useFormulario } from '../../hooks/useFormulario'
import { validarMascota } from '../../utils/validaciones'
import { ESPECIES, aTextoFecha } from '../../utils/agenda'

function FormularioMascota(props) {
  const mascota = props.mascota
  const conDueno = Boolean(props.duenos) && !mascota
  const [hoy] = useState(() => aTextoFecha(new Date()))
  const validar = (datos) => validarMascota(datos, { conDueno })
  const { valores, errores, manejarCambio, manejarSalida, validarTodo } = useFormulario(
    {
      usuarioId: '',
      nombre: mascota?.nombre ?? '',
      especie: mascota?.especie ?? '',
      sexo: mascota?.sexo ?? '',
      raza: mascota?.raza ?? '',
      fechaNacimiento: mascota?.fechaNacimiento ?? '',
      peso: mascota?.peso == null ? '' : String(mascota.peso),
      observaciones: mascota?.observaciones ?? '',
    },
    validar,
  )

  function manejarEnvio(evento) {
    evento.preventDefault()
    if (!validarTodo()) return
    const datos = {
      nombre: valores.nombre.trim(),
      especie: valores.especie,
      sexo: valores.sexo,
      raza: valores.raza.trim(),
      fechaNacimiento: valores.fechaNacimiento || undefined,
      peso: valores.peso === '' ? undefined : Number(valores.peso),
      observaciones: valores.observaciones.trim(),
    }
    props.onGuardar(conDueno ? { ...datos, usuarioId: Number(valores.usuarioId) } : datos)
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
      {conDueno && (
        <CampoSelector
          id="mascota-dueno"
          etiqueta="Dueño"
          textoInicial="Selecciona el dueño"
          opciones={props.duenos.map((d) => ({ valor: String(d.id), texto: d.nombre }))}
          {...campo('usuarioId')}
        />
      )}
      <Row>
        <Col xs={12} md={6}>
          <CampoFormulario id="mascota-nombre" etiqueta="Nombre" maxLength={50} {...campo('nombre')} />
        </Col>
        <Col xs={6} md={3}>
          <CampoSelector id="mascota-especie" etiqueta="Especie" textoInicial="Especie" opciones={ESPECIES} {...campo('especie')} />
        </Col>
        <Col xs={6} md={3}>
          <CampoSelector id="mascota-sexo" etiqueta="Sexo" textoInicial="Sexo" opciones={['Macho', 'Hembra']} {...campo('sexo')} />
        </Col>
        <Col xs={12} md={6}>
          <CampoFormulario id="mascota-raza" etiqueta="Raza (opcional)" maxLength={50} {...campo('raza')} />
        </Col>
        <Col xs={6} md={3}>
          <CampoFormulario
            id="mascota-nacimiento"
            etiqueta="Nacimiento"
            type="date"
            max={hoy}
            {...campo('fechaNacimiento')}
          />
        </Col>
        <Col xs={6} md={3}>
          <CampoFormulario id="mascota-peso" etiqueta="Peso (kg)" type="number" step="0.1" min="0" {...campo('peso')} />
        </Col>
      </Row>
      <CampoFormulario
        id="mascota-observaciones"
        etiqueta="Observaciones (opcional)"
        as="textarea"
        rows={2}
        maxLength={300}
        placeholder="Alergias, carácter, cuidados especiales..."
        {...campo('observaciones')}
      />
      <div className="d-flex gap-2">
        <Boton tipo="submit" texto={mascota ? 'Guardar cambios' : 'Registrar mascota'} disabled={props.deshabilitado || false} />
        {props.onCancelar && <Boton variante="outline-secondary" texto="Cancelar" onClick={props.onCancelar} />}
      </div>
    </Form>
  )
}

export default FormularioMascota
