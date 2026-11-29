// api: todo lo que el frontend necesita para hablar con el backend, usando Axios.
import axios from 'axios'

// La dirección del backend sale de la variable de entorno VITE_API_URL (archivo .env).
// Así el frontend y el backend pueden estar en servidores distintos.
export const URL_API = import.meta.env.VITE_API_URL

// Cliente de Axios con la dirección base y el tipo de contenido JSON.
export const clienteApi = axios.create({
  baseURL: URL_API,
  headers: { 'Content-Type': 'application/json' },
})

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

// Hace la solicitud con Axios, agrega el token si hay sesión y revisa la respuesta.
export async function pedir(ruta, opciones = {}) {
  const token = leerToken()
  const cabeceras = {}
  if (token) cabeceras.Authorization = `Bearer ${token}`

  try {
    const respuesta = await clienteApi.request({
      url: ruta,
      method: opciones.metodo ?? 'GET',
      headers: cabeceras,
      data: opciones.cuerpo,
    })
    return respuesta.status === 204 ? null : respuesta.data
  } catch (error) {
    // Sin error.response el servidor no respondió (apagado o sin red).
    if (!error.response) {
      throw new ErrorApi(0, 'No se pudo conectar con el servidor. Intenta de nuevo.')
    }
    const { status, data } = error.response
    // Con sesión iniciada, un 401 significa que el token venció o ya no sirve.
    if (status === 401 && token) alVencerSesion()
    throw new ErrorApi(status, data?.error ?? 'Ocurrió un error inesperado.', data?.detalles)
  }
}
