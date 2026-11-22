// Organismo: formulario de registro de usuario (RF04 de la ERS), con selects
// dependientes de región y comuna y validación hecha en React.
// Envía los datos a la API (POST /auth/register): el backend crea un "Dueño de mascota"
// y luego se inicia la sesión.
import { useState } from 'react'
import { Alert, Col, Form, Row } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import Boton from '../atoms/Boton'
import CampoFormulario from '../molecules/CampoFormulario'
import CampoSelector from '../molecules/CampoSelector'
import { useFormulario } from '../../hooks/useFormulario'
import { useAuth } from '../../context/AuthContext'
import { validarRegistro } from '../../utils/validaciones'
import regiones from '../../data/regiones.json'

const valoresIniciales = {
  run: '',
  nombre: '',
  apellidos: '',
  correo: '',
  clave: '',
  claveConfirmar: '',
  fechaNacimiento: '',
  region: '',
  comuna: '',
  direccion: '',
}

function FormularioRegistro() {
  const { valores, setValores, errores, manejarCambio, manejarSalida, validarTodo, reiniciar } = useFormulario(
    valoresIniciales,
    validarRegistro,
  )
  const { registrar } = useAuth()
  const navegar = useNavigate()
  const [errorRegistro, setErrorRegistro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const comunas = regiones[valores.region] ?? []

  // Al cambiar la región, la comuna elegida deja de ser válida: se limpia.
  function cambiarRegion(evento) {
    setValores({ ...valores, region: evento.target.value, comuna: '' })
  }

  async function manejarEnvio(evento) {
    evento.preventDefault()
    setErrorRegistro('')
    if (!validarTodo()) return

    setEnviando(true)
    try {
      const { claveConfirmar: _confirmacion, ...datos } = valores
      await registrar({ ...datos, run: datos.run.trim().toUpperCase(), nombre: datos.nombre.trim(), apellidos: datos.apellidos.trim() })
      reiniciar()
      navegar('/', { replace: true, state: { aviso: '¡Cuenta creada! Ya tienes la sesión iniciada.' } })
    } catch (error) {
      // Por ejemplo: el correo ya está registrado (409) o un dato no pasó la validación del backend (400).
      const detalles = Object.values(error.detalles ?? {})
      setErrorRegistro(detalles.length > 0 ? detalles.join(' ') : error.message)
      setEnviando(false)
    }
  }

  // Props comunes a todos los campos, para no repetirlas.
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
        <Col xs={12} md={6}>
          <CampoFormulario id="run" etiqueta="RUN" placeholder="123456785" ayuda="Sin puntos ni guion." {...campo('run')} />
        </Col>
        <Col xs={12} md={6}>
          <CampoFormulario id="fecha-nacimiento" etiqueta="Fecha de nacimiento (opcional)" type="date" {...campo('fechaNacimiento')} />
        </Col>
        <Col xs={12} md={6}>
          <CampoFormulario id="nombre" etiqueta="Nombre" autoComplete="given-name" {...campo('nombre')} />
        </Col>
        <Col xs={12} md={6}>
          <CampoFormulario id="apellidos" etiqueta="Apellidos" autoComplete="family-name" {...campo('apellidos')} />
        </Col>
        <Col xs={12}>
          <CampoFormulario id="correo-registro" etiqueta="Correo electrónico" type="email" autoComplete="email" {...campo('correo')} />
        </Col>
        <Col xs={12} md={6}>
          <CampoFormulario id="clave" etiqueta="Contraseña" type="password" autoComplete="new-password" ayuda="Entre 4 y 10 caracteres." {...campo('clave')} />
        </Col>
        <Col xs={12} md={6}>
          <CampoFormulario id="clave-confirmar" etiqueta="Confirmar contraseña" type="password" autoComplete="new-password" {...campo('claveConfirmar')} />
        </Col>
        <Col xs={12} md={6}>
          <CampoSelector
            id="region"
            etiqueta="Región"
            textoInicial="Selecciona tu región"
            opciones={Object.keys(regiones)}
            {...campo('region')}
            onChange={cambiarRegion}
          />
        </Col>
        <Col xs={12} md={6}>
          <CampoSelector
            id="comuna"
            etiqueta="Comuna"
            textoInicial={valores.region ? 'Selecciona tu comuna' : 'Selecciona primero tu región'}
            opciones={comunas}
            disabled={!valores.region}
            {...campo('comuna')}
          />
        </Col>
        <Col xs={12}>
          <CampoFormulario id="direccion" etiqueta="Dirección" autoComplete="street-address" {...campo('direccion')} />
        </Col>
      </Row>
      <div className="d-grid">
        <Boton tipo="submit" texto={enviando ? 'Creando cuenta...' : 'Crear cuenta'} size="lg" disabled={enviando} />
      </div>
      {errorRegistro && (
        <Alert variant="danger" className="mt-3 mb-0" role="alert">
          {errorRegistro}
        </Alert>
      )}
    </Form>
  )
}

export default FormularioRegistro
