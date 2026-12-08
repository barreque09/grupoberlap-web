/* Grupo BERLAP: contexto comercial y eventos de intención, sin datos personales. */
(function () {
  'use strict';
  const services = Object.freeze({
    'ultrasonido-industrial': 'Ultrasonido industrial (UT)',
    'liquidos-penetrantes': 'Líquidos penetrantes (PT)',
    'particulas-magneticas': 'Partículas magnéticas (MT)',
    'inspeccion-visual': 'Inspección visual (VT)',
    'medicion-de-espesores': 'Medición de espesores por ultrasonido',
    'radiografia-industrial': 'Radiografía industrial (RT)',
    'inspeccion-equipos-izaje': 'Inspección de equipos de izaje',
    'inspeccion-recipientes-presion': 'Inspección de recipientes a presión',
    'inspeccion-rodillos-industriales': 'Inspección de rodillos industriales',
    'pruebas-no-destructivas-mantenimiento': 'Pruebas no destructivas para mantenimiento'
  });
  const advice = 'Requiero asesoría técnica';
  const knownServices = new Set([...Object.values(services), advice]);
  const match = window.location.pathname.match(/^\/servicios\/([^/]+)\.html$/);
  const pageService = match && Object.prototype.hasOwnProperty.call(services, match[1]) ? services[match[1]] : '';
  const form = document.getElementById('cotizacion');
  const serviceInput = form && form.querySelector('[name="servicio"]');
  function currentService() {
    const value = serviceInput ? serviceInput.value : pageService;
    return knownServices.has(value) ? value : '';
  }
  function isWhatsApp(href) {
    return /^https:\/\/(?:api\.)?wa\.me\//i.test(href) || /^https:\/\/api\.whatsapp\.com\//i.test(href);
  }
  // Todas las rutas de contacto en páginas de servicio conservan su contexto.
  if (pageService) {
    document.querySelectorAll('a[href]').forEach(function (link) {
      const href = link.getAttribute('href');
      if (!/^\/contacto\.html(?:\?|$)/.test(href)) return;
      const url = new URL(href, window.location.origin);
      url.searchParams.set('servicio', pageService);
      link.setAttribute('href', url.pathname + url.search + url.hash);
    });
  }
  const whatsappLinks = Array.from(document.querySelectorAll('a[href]'))
    .filter(link => isWhatsApp(link.getAttribute('href') || ''))
    .map(link => ({ link, original: link.getAttribute('href') }));
  function updateWhatsApp() {
    const service = currentService();
    whatsappLinks.forEach(function ({ link, original }) {
      if (!service) {
        link.setAttribute('href', original);
        return;
      }
      const url = new URL(original);
      // Conserva el número y el resto de los parámetros del enlace original.
      url.searchParams.set('text',
        'Hola, me interesa cotizar con Grupo BERLAP.\nServicio de interés: ' + service +
        '\nEmpresa: \nCiudad y estado: \nEquipo o cantidad: \nFecha requerida: ');
      link.setAttribute('href', url.toString());
    });
  }
  if (pageService || serviceInput) updateWhatsApp();
  if (serviceInput) {
    serviceInput.addEventListener('input', updateWhatsApp);
    serviceInput.addEventListener('change', updateWhatsApp);
    window.addEventListener('pageshow', updateWhatsApp);
  }
  function track(name, method, service) {
    if (typeof window.gtag !== 'function') return;
    const params = { contact_method: method, page_path: window.location.pathname };
    if (knownServices.has(service)) params.service_interest = service;
    window.gtag('event', name, params);
  }
  document.addEventListener('click', function (event) {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    const service = currentService();
    if (isWhatsApp(href)) {
      track('whatsapp_click', 'whatsapp', service);
      track('contact_click', 'whatsapp', service);
    } else if (/^tel:/i.test(href)) {
      track('phone_click', 'telephone', service);
      track('contact_click', 'telephone', service);
    } else if (/^mailto:/i.test(href)) {
      track('email_click', 'email', service);
      track('contact_click', 'email', service);
    } else if (/^\/contacto\.html(?:\?|$)/.test(href) && /cotiz|asesor/i.test(link.textContent)) {
      const requested = new URL(href, window.location.origin).searchParams.get('servicio');
      track('quote_click', 'form', requested || service);
    }
  });
  if (form) form.addEventListener('submit', function () {
    if (!form.checkValidity()) return;
    track('quote_form_attempt', 'email', currentService());
  });
})();
