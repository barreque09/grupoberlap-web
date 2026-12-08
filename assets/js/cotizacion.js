/* Grupo BERLAP: preselección editable del servicio y asesoría técnica.
   El envío permanece como POST nativo a Netlify Forms. */
(function () {
  'use strict';
  const form = document.getElementById('cotizacion');
  if (!form) return;
  const serviceInput = form.querySelector('[name="servicio"]');
  if (!serviceInput) return;
  const selected = new URLSearchParams(window.location.search).get('servicio');
  const options = Array.from(document.querySelectorAll('#lista-servicios option'), option => option.value);
  if (selected && options.includes(selected) && !serviceInput.value) {
    serviceInput.value = selected;
  }
  const advice = document.getElementById('asesoria-tecnica');
  if (advice) advice.addEventListener('click', function () {
    serviceInput.value = 'Requiero asesoría técnica';
    serviceInput.dispatchEvent(new Event('input', { bubbles: true }));
    const message = form.querySelector('[name="mensaje"]');
    if (message) message.focus();
  });
})();
