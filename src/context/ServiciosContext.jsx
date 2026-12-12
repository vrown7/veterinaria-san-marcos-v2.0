// ServiciosContext: el puente entre los services (los datos) y las pantallas (React).
// Guarda en el estado de React el catálogo y las categorías que entrega la API,
// para que el catálogo público y el panel de administración vean siempre lo mismo.
import { createContext, useContext, useEffect, useState } from 'react'
import * as servicioService from '../services/servicioService'
import * as categoriaService from '../services/categoriaService'

const ServiciosContext = createContext(null)

export function ServiciosProvider(props) {
  const [servicios, setServicios] = useState([])
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  // Al abrir la página se piden a la API el catálogo y las categorías.
  useEffect(() => {
    Promise.all([servicioService.listarServicios(), categoriaService.listarCategorias()])
      .then(([listaServicios, listaCategorias]) => {
        setServicios(listaServicios)
        setCategorias(listaCategorias)
      })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [])

  async function recargar() {
    const [listaServicios, listaCategorias] = await Promise.all([
      servicioService.listarServicios(),
      categoriaService.listarCategorias(),
    ])
    setServicios(listaServicios)
    setCategorias(listaCategorias)
  }

  // ---- Servicios (cada función lanza el error de la API para que la pantalla lo muestre) ----
  async function crear(datos) {
    const nuevo = await servicioService.crearServicio(datos)
    await recargar()
    return nuevo
  }

  async function actualizar(id, cambios) {
    const actualizado = await servicioService.actualizarServicio(id, cambios)
    await recargar()
    return actualizado
  }

  async function eliminar(id) {
    await servicioService.eliminarServicio(id)
    await recargar()
  }

  // ---- Categorías (el backend responde 409 si el nombre se repite o si tiene servicios) ----
  async function crearCategoria(datos) {
    await categoriaService.crearCategoria(datos)
    await recargar()
  }

  // Los servicios guardan el id de la categoría: si cambia el nombre, el catálogo lo muestra al recargar.
  async function actualizarCategoria(id, cambios) {
    await categoriaService.actualizarCategoria(id, cambios)
    await recargar()
  }

  async function eliminarCategoria(id) {
    await categoriaService.eliminarCategoria(id)
    await recargar()
  }

  return (
    <ServiciosContext.Provider
      value={{
        servicios,
        cargando,
        error,
        categorias,
        crear,
        actualizar,
        eliminar,
        recargar,
        crearCategoria,
        actualizarCategoria,
        eliminarCategoria,
      }}
    >
      {props.children}
    </ServiciosContext.Provider>
  )
}

// Hook propio: const { servicios, crear } = useServicios()
export function useServicios() {
  const contexto = useContext(ServiciosContext)
  if (!contexto) {
    throw new Error('useServicios debe usarse dentro de un ServiciosProvider')
  }
  return contexto
}
