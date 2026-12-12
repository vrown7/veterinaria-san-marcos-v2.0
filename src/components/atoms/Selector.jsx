// Átomo: lista desplegable (select). Las opciones llegan por props: pueden ser textos
// o { valor, texto, deshabilitada } cuando lo que se guarda no es lo que se muestra (ej. un id).
import { Form } from 'react-bootstrap'

function Selector(props) {
  const textoInicial = props.textoInicial || 'Selecciona una opción'
  // Se copian los props y se quitan los propios del átomo; el resto va al <select>.
  const atributos = { ...props }
  delete atributos.opciones
  delete atributos.textoInicial
  return (
    <Form.Select {...atributos}>
      <option value="">{textoInicial}</option>
      {props.opciones.map((opcion) => {
        const { valor, texto, deshabilitada } = typeof opcion === 'object' ? opcion : { valor: opcion, texto: opcion }
        return (
          <option key={valor} value={valor} disabled={deshabilitada}>
            {texto}
          </option>
        )
      })}
    </Form.Select>
  )
}

export default Selector
