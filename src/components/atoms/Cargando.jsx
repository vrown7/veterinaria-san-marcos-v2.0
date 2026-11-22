// Átomo: indicador de carga mientras se espera la respuesta de la API.
import { Spinner } from 'react-bootstrap'

function Cargando(props) {
  const texto = props.texto || 'Cargando...'
  return (
    <div className="text-center py-4">
      <Spinner animation="border" role="status">
        <span className="visually-hidden">{texto}</span>
      </Spinner>
    </div>
  )
}

export default Cargando
