// AuthContext: la sesión del usuario, compartida por toda la aplicación.
// El token JWT vive en sessionStorage (ver services/api.js). Al recargar la página
// se le pregunta al backend quién es el dueño del token para recuperar la sesión.
import { createContext, useContext, useEffect, useState } from 'react'
import * as usuarioService from '../services/usuarioService'
import { guardarToken, leerToken, registrarAlVencerSesion, segundosRestantes } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider(props) {
  const [usuario, setUsuario] = useState(null)
  // Mientras se revisa el token guardado, las rutas protegidas esperan.
  const [cargando, setCargando] = useState(() => Boolean(leerToken()))

  function cerrarSesion() {
    guardarToken(null)
    setUsuario(null)
  }

  // Al abrir o recargar la página: si hay token guardado, se recupera la sesión.
  useEffect(() => {
    registrarAlVencerSesion(cerrarSesion)
    if (!leerToken()) return
    usuarioService
      .obtenerPerfil()
      .then((perfil) => setUsuario(perfil))
      .catch(() => cerrarSesion())
      .finally(() => setCargando(false))
  }, [])

  // Cierra la sesión sola cuando el token vence.
  useEffect(() => {
    const token = leerToken()
    if (!usuario || !token) return
    const temporizador = setTimeout(cerrarSesion, Math.max(segundosRestantes(token), 0) * 1000)
    return () => clearTimeout(temporizador)
  }, [usuario])

  // Devuelve el usuario si el backend acepta las credenciales; si no, lanza el error de la API.
  async function iniciarSesion(correo, clave) {
    const sesion = await usuarioService.iniciarSesion(correo, clave)
    guardarToken(sesion.accessToken)
    const perfil = await usuarioService.obtenerPerfil()
    setUsuario(perfil)
    return perfil
  }

  // El registro público crea un "Dueño de mascota" (el rol lo asigna el backend)
  // y luego inicia sesión con los mismos datos.
  async function registrar(datos) {
    await usuarioService.registrar(datos)
    return iniciarSesion(datos.correo, datos.clave)
  }

  // Vuelve a leer los datos del usuario (por ejemplo, después de editar su perfil).
  async function refrescarSesion() {
    setUsuario(await usuarioService.obtenerPerfil())
  }

  const esPersonal = usuario?.rol === 'Administrador' || usuario?.rol === 'Recepcionista'

  return (
    <AuthContext.Provider value={{ usuario, cargando, esPersonal, iniciarSesion, cerrarSesion, registrar, refrescarSesion }}>
      {props.children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider')
  }
  return contexto
}
