
const formularioContacto = document.getElementById('formulario-contacto');
const estadoFormulario = document.getElementById('estado-formulario');

if (formularioContacto && estadoFormulario) {
    formularioContacto.addEventListener('submit', (evento) => {
        evento.preventDefault();

        if (!formularioContacto.checkValidity()) {
            formularioContacto.reportValidity();
            return;
        }

        estadoFormulario.textContent =
            'El formulario se validó correctamente. Esta versión de demostración todavía no envía el mensaje; es necesario conectarla a un servicio de recepción.';

        estadoFormulario.focus();
    });
}
