// citaService: solicitudes de cita (flujo principal), consultando la API del backend.
// El backend decide qué citas ve cada usuario: el dueño solo las suyas, el personal todas.
import { pedir } from './api'

export function listarCitas() {
  return pedir('/citas')
}

export function obtenerCita(id) {
  return pedir(`/citas/${id}`)
}

// Crea la cita "Pendiente". Solo se envía qué servicios y cuántos: el precio y el total
// los calcula el backend con el catálogo, y descuenta los cupos.
export function crearCita(datos) {
  return pedir('/citas', { metodo: 'POST', cuerpo: datos })
}

// "Confirmada" o "Cancelada". Si el horario ya tiene otra cita confirmada, el backend responde 409.
export function cambiarEstado(id, estado) {
  return pedir(`/citas/${id}/estado`, { metodo: 'PATCH', cuerpo: { estado } })
}

// La recepcionista propone otro horario: la cita queda "Reprogramada" hasta que el dueño acepte.
export function proponerHorario(id, fecha, hora) {
  return pedir(`/citas/${id}/propuesta`, { metodo: 'PATCH', cuerpo: { fecha, hora } })
}

// El dueño acepta el horario propuesto y la cita queda confirmada.
export function aceptarPropuesta(id) {
  return pedir(`/citas/${id}/aceptar-propuesta`, { metodo: 'POST' })
}

export function eliminarCita(id) {
  return pedir(`/citas/${id}`, { metodo: 'DELETE' })
}
