// Los datos del cliente se guardan y se muestran siempre enmascarados.
// Después de iniciar el pago nadie vuelve a necesitar el dato completo.

export function mascararTelefono(telefono) {
  if (typeof telefono !== 'string' || telefono.length < 7) return '***'
  return `${telefono.slice(0, 4)}${'*'.repeat(telefono.length - 6)}${telefono.slice(-2)}`
}

export function mascararCedula(cedula) {
  if (typeof cedula !== 'string' || cedula.length < 4) return '***'
  return `${cedula[0]}${'*'.repeat(cedula.length - 3)}${cedula.slice(-2)}`
}
