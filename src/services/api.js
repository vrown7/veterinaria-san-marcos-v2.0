// api: todo lo que el frontend necesita para hablar con el backend.
// El backend corre en el mismo servidor que el frontend, en el puerto 3000.
// Así la dirección sirve igual en localhost y con la IP pública de EC2.
export const URL_API = `http://${window.location.hostname}:3000/api/v1`

// El token se guarda en sessionStorage: sobrevive a recargar la página,
// pero se borra al cerrar la pestaña (queda menos tiempo expuesto que en localStorage).
const CLAVE_TOKEN = 'vsm_token'

export function leerToken() {
  return sessionStorage.getItem(CLAVE_TOKEN)
}

export function guardarToken(token) {
  if (token) sessionStorage.setItem(CLAVE_TOKEN, token)
  else sessionStorage.removeItem(CLAVE_TOKEN)
}

// Segundos que le quedan al token, leyendo su campo "exp".
// Solo se usa para cerrar la sesión a tiempo: quien valida el token es el backend.
export function segundosRestantes(token) {
  try {
    const datos = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return datos.exp - Math.floor(Date.now() / 1000)
  } catch {
    return 0
  }
}

// AuthContext registra aquí qué hacer cuando la API responde 401 (token vencido o inválido).
let alVencerSesion = () => {}
export function registrarAlVencerSesion(funcion) {
  alVencerSesion = funcion
}

// Error que trae el estado HTTP y los mensajes por campo que manda el backend.
export class ErrorApi extends Error {
  constructor(estado, mensaje, detalles) {
    super(mensaje)
    this.estado = estado
    this.detalles = detalles ?? {}
  }
}

// Hace la solicitud con fetch, agrega el token si hay sesión y revisa la respuesta.
export async function pedir(ruta, opciones = {}) {
  const token = leerToken()
  const cabeceras = { 'Content-Type': 'application/json' }
  if (token) cabeceras.Authorization = `Bearer ${token}`

  let respuesta
  try {
    respuesta = await fetch(`${URL_API}${ruta}`, {
      method: opciones.metodo ?? 'GET',
      headers: cabeceras,
      body: opciones.cuerpo ? JSON.stringify(opciones.cuerpo) : undefined,
    })
  } catch {
    throw new ErrorApi(0, 'No se pudo conectar con el servidor. Intenta de nuevo.')
  }

  if (respuesta.status === 204) return null
  const datos = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    // Con sesión iniciada, un 401 significa que el token venció o ya no sirve.
    if (respuesta.status === 401 && token) alVencerSesion()
    throw new ErrorApi(respuesta.status, datos?.error ?? 'Ocurrió un error inesperado.', datos?.detalles)
  }
  return datos
}
