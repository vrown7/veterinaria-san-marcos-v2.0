// reporteService: reportes de atención e ítems críticos (solo personal). Los calcula el backend.
import { pedir } from './api'

// Atenciones del período, citas por estado, pacientes nuevos y servicios más pedidos.
export function reporteAtenciones(desde, hasta) {
  return pedir(`/reportes/atenciones?desde=${desde}&hasta=${hasta}`)
}

// Servicios con pocos cupos y días con la agenda casi llena.
export function itemsCriticos() {
  return pedir('/reportes/criticos')
}
