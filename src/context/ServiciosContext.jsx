// ServiciosContext: el puente entre los services (los datos) y las pantallas (React).
// Guarda en el estado de React el catálogo que entrega la API y las categorías,
// para que el catálogo público y el panel de administración vean siempre lo mismo.
import { createContext, useContext, useEffect, useState } from 'react'
import * as servicioService from '../services/servicioService'
import * as categoriaService from '../services/categoriaService'

const ServiciosContext = createContext(null)

export function ServiciosProvider(props) {
  const [servicios, setServicios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  // Las categorías siguen en el navegador: su CRUD queda fuera de esta etapa.
  const [categorias, setCategorias] = useState(() => categoriaService.listarCategorias())

  // Al abrir la página se pide el catálogo a la API.
  useEffect(() => {
    servicioService
      .listarServicios()
      .then(setServicios)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [])

  async function recargar() {
    setServicios(await servicioService.listarServicios())
    setCategorias(categoriaService.listarCategorias())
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

  // ---- Categorías ----
  function crearCategoria(datos) {
    categoriaService.crearCategoria(datos)
    setCategorias(categoriaService.listarCategorias())
  }

  // Si cambia el nombre, los servicios de esa categoría se actualizan en la API con el nombre nuevo.
  async function actualizarCategoria(id, cambios) {
    const anterior = categoriaService.obtenerCategoria(id)
    categoriaService.actualizarCategoria(id, cambios)
    if (anterior && cambios.nombre && cambios.nombre !== anterior.nombre) {
      const afectados = servicios.filter((s) => s.categoria === anterior.nombre)
      await Promise.all(afectados.map((s) => servicioService.actualizarServicio(s.id, { categoria: cambios.nombre })))
    }
    await recargar()
  }

  // Una categoría con servicios no se puede eliminar (quedarían servicios sin categoría).
  function eliminarCategoria(id) {
    const categoria = categoriaService.obtenerCategoria(id)
    if (servicios.some((s) => s.categoria === categoria?.nombre)) {
      throw new Error('No se puede eliminar: la categoría tiene servicios asociados.')
    }
    categoriaService.eliminarCategoria(id)
    setCategorias(categoriaService.listarCategorias())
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
