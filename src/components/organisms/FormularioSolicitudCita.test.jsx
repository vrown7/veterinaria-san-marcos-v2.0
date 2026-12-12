import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioSolicitudCita from './FormularioSolicitudCita'
import * as citaService from '../../services/citaService'

const usuario = { nombre: 'Ana', apellidos: 'Pérez Soto', correo: 'ana@gmail.com' }
const mascotas = [
  { id: 3, nombre: 'Luna', especie: 'Perro' },
  { id: 4, nombre: 'Michi', especie: 'Gato' },
]

describe('organismo FormularioSolicitudCita', () => {
  test('con sesión iniciada completa solo los datos de la persona (props)', () => {
    render(<FormularioSolicitudCita usuario={usuario} onConfirmar={vi.fn()} />)

    expect(screen.getByLabelText('Nombre')).toHaveValue('Ana')
    expect(screen.getByLabelText('Apellidos')).toHaveValue('Pérez Soto')
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('ana@gmail.com')
  })

  test('si faltan datos muestra los errores y no confirma la solicitud', async () => {
    const onConfirmar = vi.fn()
    render(<FormularioSolicitudCita onConfirmar={onConfirmar} />)

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar solicitud de cita' }))

    expect(screen.getByText('Selecciona una de tus mascotas.')).toBeInTheDocument()
    expect(screen.getByText('Indica el motivo de la cita.')).toBeInTheDocument()
    expect(screen.getByText('Selecciona una fecha.')).toBeInTheDocument()
    expect(onConfirmar).not.toHaveBeenCalled()
  })

  test('muestra solo las mascotas del dueño para elegir (props)', () => {
    render(<FormularioSolicitudCita usuario={usuario} mascotas={mascotas} onConfirmar={vi.fn()} />)

    expect(screen.getByRole('option', { name: 'Luna (Perro)' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Michi (Gato)' })).toBeInTheDocument()
  })

  test('al elegir la fecha consulta la disponibilidad y bloquea los horarios ocupados', async () => {
    const espia = vi
      .spyOn(citaService, 'obtenerDisponibilidad')
      .mockResolvedValue([
        { hora: '09:00', disponible: true },
        { hora: '10:00', disponible: false },
      ])
    render(<FormularioSolicitudCita usuario={usuario} mascotas={mascotas} onConfirmar={vi.fn()} />)

    await userEvent.type(screen.getByLabelText('Fecha'), '2030-01-08')

    expect(espia).toHaveBeenCalledWith('2030-01-08')
    expect(await screen.findByRole('option', { name: '10:00 (ocupado)' })).toBeDisabled()
    expect(screen.getByRole('option', { name: '09:00' })).toBeEnabled()
    espia.mockRestore()
  })
})
