/* =========================================================
   form.js · Validación en tiempo real del formulario de viaje
   Usa la validación nativa de HTML5 (required, type="email",
   min, max, minlength…) a través de la API "validity" del navegador,
   y muestra mensajes propios en español mientras se escribe.
   ========================================================= */

/** Devuelve la fecha de hoy en formato AAAA-MM-DD (el que usa <input type="date">). */
function fechaDeHoy() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

/** Elige un mensaje de error según el problema que detecta el navegador. */
function mensajeDeError(campo) {
  const v = campo.validity;

  if (v.valid) return '';
  if (v.valueMissing) {
    return campo.type === 'checkbox' ? 'Debes aceptar la política de privacidad.' : 'Este campo es obligatorio.';
  }
  if (v.typeMismatch) return 'Introduce un correo válido, por ejemplo nombre@ejemplo.com.';
  if (v.tooShort) return `Escribe al menos ${campo.minLength} caracteres.`;
  if (v.rangeUnderflow) {
    return campo.type === 'date' ? 'La fecha no puede ser anterior a hoy.' : `El mínimo es ${campo.min}.`;
  }
  if (v.rangeOverflow) return `El máximo es ${campo.max}.`;
  if (v.badInput) return 'Introduce un valor válido.';
  return campo.validationMessage;
}

/** Pinta el estado (válido / inválido) de un campo y su mensaje. */
function validarCampo(campo) {
  const error = document.getElementById(`error-${campo.id}`);
  const mensaje = mensajeDeError(campo);

  campo.classList.toggle('invalido', mensaje !== '');
  campo.classList.toggle('valido', mensaje === '');
  campo.setAttribute('aria-invalid', String(mensaje !== ''));
  if (error) error.textContent = mensaje;

  return mensaje === '';
}

function limpiarEstados(formulario) {
  formulario.querySelectorAll('.valido, .invalido').forEach((campo) => {
    campo.classList.remove('valido', 'invalido');
    campo.removeAttribute('aria-invalid');
  });
  formulario.querySelectorAll('.campo__error').forEach((error) => (error.textContent = ''));
}

function iniciarFormulario() {
  const formulario = document.getElementById('form-viaje');
  const botonEnviar = document.getElementById('btn-enviar');
  const aviso = document.getElementById('aviso-formulario');
  const mensaje = document.getElementById('mensaje');
  const contador = document.getElementById('contador-mensaje');
  const camposValidables = formulario.querySelectorAll('input[required], select[required]');

  // No se pueden elegir fechas pasadas
  document.getElementById('fecha').min = fechaDeHoy();

  const actualizarBoton = () => {
    botonEnviar.disabled = !formulario.checkValidity();
  };

  // Validación en tiempo real de cada campo
  camposValidables.forEach((campo) => {
    campo.addEventListener('input', () => validarCampo(campo));
    campo.addEventListener('change', () => validarCampo(campo));
    campo.addEventListener('blur', () => validarCampo(campo));
  });

  formulario.addEventListener('input', () => {
    actualizarBoton();
    aviso.hidden = true;
  });
  formulario.addEventListener('change', actualizarBoton);

  // Contador de caracteres del textarea
  mensaje.addEventListener('input', () => {
    contador.textContent = `${mensaje.value.length} / ${mensaje.maxLength} caracteres`;
  });

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault(); // no recargamos la página

    let todoValido = true;
    camposValidables.forEach((campo) => {
      if (!validarCampo(campo)) todoValido = false;
    });

    if (!todoValido) {
      formulario.querySelector('.invalido')?.focus();
      return;
    }

    const datos = new FormData(formulario);
    const destino = formulario.destino.selectedOptions[0].textContent;
    const fecha = new Date(`${datos.get('fecha')}T00:00`).toLocaleDateString('es-ES', {
      day: 'numeric', month: 'long', year: 'numeric'
    });

    aviso.textContent = `¡Gracias, ${datos.get('nombre')}! Hemos recibido tu solicitud para viajar a ${destino} el ${fecha} (${datos.get('viajeros')} viajero/s). Te escribiremos a ${datos.get('email')}.`;

    formulario.reset();
    aviso.hidden = false;
  });

  // Al borrar el formulario se limpian también los estados visuales
  formulario.addEventListener('reset', () => {
    // setTimeout: esperamos a que el navegador vacíe los campos
    setTimeout(() => {
      limpiarEstados(formulario);
      contador.textContent = `0 / ${mensaje.maxLength} caracteres`;
      actualizarBoton();
    });
  });

  actualizarBoton();
}
