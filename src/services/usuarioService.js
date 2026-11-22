// usuarioService: usuarios e inicio de sesión, consultando la API del backend.
import { pedir } from './api'

export function iniciarSesion(correo, clave) {
  return pedir('/auth/login', { metodo: 'POST', cuerpo: { correo, clave } })
}

export function registrar(datos) {
  return pedir('/auth/register', { metodo: 'POST', cuerpo: datos })
}

// Datos del usuario dueño del token.
export function obtenerPerfil() {
  return pedir('/auth/me')
}

export function listarUsuarios() {
  return pedir('/usuarios')
}

export function obtenerUsuario(id) {
  return pedir(`/usuarios/${id}`)
}

export function crearUsuario(datos) {
  return pedir('/usuarios', { metodo: 'POST', cuerpo: datos })
}

// Si "cambios.clave" viene vacía, el backend mantiene la contraseña anterior.
export function actualizarUsuario(id, cambios) {
  return pedir(`/usuarios/${id}`, { metodo: 'PUT', cuerpo: cambios })
}

// No borra al usuario: el backend lo deja inactivo y ya no puede iniciar sesión.
export function desactivarUsuario(id) {
  return pedir(`/usuarios/${id}`, { metodo: 'DELETE' })
}
