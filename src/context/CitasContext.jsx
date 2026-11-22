// CitasContext: las solicitudes de cita, compartidas entre "Mis citas" (dueño)
// y el panel de administración (recepcionista y administrador).
// Se piden a la API cuando hay sesión: el backend entrega solo las que ese usuario puede ver.
import { createContext, useContext, useEffect, useState } from 'react'
import * as citaService from '../services/citaService'
import { useAuth } from './AuthContext'

const CitasContext = createContext(null)

export function CitasProvider(props) {
  const { usuario } = useAuth()
  const [citas, setCitas] = useState([])
  // id del usuario para el que ya se cargaron las citas (así se sabe si falta cargar).
  const [cargadasPara, setCargadasPara] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!usuario) return
    citaService
      .listarCitas()
      .then((lista) => {
        setCitas(lista)
        setError('')
      })
      .catch((e) => setError(e.message))
      .finally(() => setCargadasPara(usuario.id))
  }, [usuario])

  // Sin sesión no se muestra ninguna cita.
  const visibles = usuario ? citas : []
  const cargando = Boolean(usuario) && cargadasPara !== usuario.id

  async function recargar() {
    setCitas(await citaService.listarCitas())
  }

  // Cada función lanza el error de la API (400, 403, 409...) para que la pantalla lo muestre.
  async function crear(datos) {
    const nueva = await citaService.crearCita(datos)
    await recargar()
    return nueva
  }

  async function cambiarEstado(id, estado) {
    await citaService.cambiarEstado(id, estado)
    await recargar()
  }

  async function proponerHorario(id, fecha, hora) {
    await citaService.proponerHorario(id, fecha, hora)
    await recargar()
  }

  async function aceptarPropuesta(id) {
    await citaService.aceptarPropuesta(id)
    await recargar()
  }

  async function eliminar(id) {
    await citaService.eliminarCita(id)
    await recargar()
  }

  return (
    <CitasContext.Provider
      value={{ citas: visibles, cargando, error, crear, cambiarEstado, proponerHorario, aceptarPropuesta, eliminar, recargar }}
    >
      {props.children}
    </CitasContext.Provider>
  )
}

export function useCitas() {
  const contexto = useContext(CitasContext)
  if (!contexto) {
    throw new Error('useCitas debe usarse dentro de un CitasProvider')
  }
  return contexto
}
