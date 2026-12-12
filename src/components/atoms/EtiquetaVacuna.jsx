// Átomo: estado de una vacuna según los días que le quedan antes de vencer.
import { Badge } from 'react-bootstrap'
import { estadoVacuna } from '../../utils/fichas'

const COLORES = { Vencida: 'danger', 'Por vencer': 'warning', Vigente: 'success' }

function EtiquetaVacuna(props) {
  const estado = estadoVacuna(props.diasParaVencer)
  return (
    <Badge bg={COLORES[estado]} text={estado === 'Por vencer' ? 'dark' : undefined}>
      {estado}
    </Badge>
  )
}

export default EtiquetaVacuna
