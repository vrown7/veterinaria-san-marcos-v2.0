// categoriaService: CRUD de las categorías del catálogo, consultando la API del backend.
// Leer es público; crear, editar y eliminar exigen el token de un Administrador.
import { pedir } from './api'

export function listarCategorias() {
  return pedir('/categorias')
}

export function crearCategoria(datos) {
  return pedir('/categorias', { metodo: 'POST', cuerpo: datos })
}

export function actualizarCategoria(id, cambios) {
  return pedir(`/categorias/${id}`, { metodo: 'PUT', cuerpo: cambios })
}

// El backend responde 409 si la categoría todavía tiene servicios.
export function eliminarCategoria(id) {
  return pedir(`/categorias/${id}`, { metodo: 'DELETE' })
}
