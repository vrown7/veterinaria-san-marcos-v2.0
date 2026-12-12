// mascotaService: mascotas (fichas de pacientes), historial clínico y avisos de vacunas.
// El backend decide qué ve cada usuario: el dueño solo sus mascotas, el personal todas.
import { pedir } from './api'

// El personal puede pedir las mascotas de un dueño con usuarioId.
export function listarMascotas(usuarioId) {
  return pedir(usuarioId ? `/mascotas?usuarioId=${usuarioId}` : '/mascotas')
}

export function crearMascota(datos) {
  return pedir('/mascotas', { metodo: 'POST', cuerpo: datos })
}

export function actualizarMascota(id, cambios) {
  return pedir(`/mascotas/${id}`, { metodo: 'PUT', cuerpo: cambios })
}

// El backend responde 409 si la mascota ya tiene citas o historial clínico.
export function eliminarMascota(id) {
  return pedir(`/mascotas/${id}`, { metodo: 'DELETE' })
}

// Ficha completa: { mascota, atenciones, vacunas }.
export function obtenerHistorial(id) {
  return pedir(`/mascotas/${id}/historial`)
}

// Solo el personal: diagnóstico, tratamiento, medicamentos, vacunas y próximo control.
export function registrarAtencion(id, datos) {
  return pedir(`/mascotas/${id}/atenciones`, { metodo: 'POST', cuerpo: datos })
}

// Vacunas que vencen en los próximos "dias" días (o que ya vencieron).
export function avisosVacunas(dias = 30) {
  return pedir(`/vacunas/avisos?dias=${dias}`)
}
