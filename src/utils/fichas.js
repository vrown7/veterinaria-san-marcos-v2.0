// Reglas de las fichas clínicas (funciones puras, sin React).

// Una vacuna "por vencer" es la que vence dentro de los próximos 30 días.
export const DIAS_AVISO_VACUNA = 30

export function estadoVacuna(diasParaVencer) {
  if (diasParaVencer < 0) return 'Vencida'
  if (diasParaVencer <= DIAS_AVISO_VACUNA) return 'Por vencer'
  return 'Vigente'
}

// Texto del aviso: "vence en 5 días", "vence hoy" o "venció hace 3 días".
export function textoVencimiento(diasParaVencer) {
  if (diasParaVencer === 0) return 'vence hoy'
  if (diasParaVencer < 0) return `venció hace ${-diasParaVencer} ${diasParaVencer === -1 ? 'día' : 'días'}`
  return `vence en ${diasParaVencer} ${diasParaVencer === 1 ? 'día' : 'días'}`
}

// Edad aproximada a partir de la fecha de nacimiento: "3 años" o "8 meses".
export function calcularEdad(fechaNacimiento, hoy = new Date()) {
  if (!fechaNacimiento) return ''
  const nacimiento = new Date(`${fechaNacimiento}T00:00:00`)
  let meses = (hoy.getFullYear() - nacimiento.getFullYear()) * 12 + hoy.getMonth() - nacimiento.getMonth()
  if (hoy.getDate() < nacimiento.getDate()) meses -= 1
  if (meses < 12) return `${Math.max(meses, 0)} ${meses === 1 ? 'mes' : 'meses'}`
  const anios = Math.floor(meses / 12)
  return `${anios} ${anios === 1 ? 'año' : 'años'}`
}
