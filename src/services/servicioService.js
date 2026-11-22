// servicioService: CRUD del catálogo de servicios veterinarios, consultando la API del backend.
// Leer es público; crear, editar y eliminar exigen el token de un Administrador.
import { pedir } from './api'

export function listarServicios() {
  return pedir('/servicios')
}

export function obtenerServicio(id) {
  return pedir(`/servicios/${id}`)
}

export function crearServicio(datos) {
  return pedir('/servicios', { metodo: 'POST', cuerpo: datos })
}

export function actualizarServicio(id, cambios) {
  return pedir(`/servicios/${id}`, { metodo: 'PUT', cuerpo: cambios })
}

// El backend responde 409 si el servicio ya está en alguna cita.
export function eliminarServicio(id) {
  return pedir(`/servicios/${id}`, { metodo: 'DELETE' })
}
