/* Constructora Difa C.A. – landing page
   ============================================================
   DATOS DE CONTACTO: todos los enlaces de la página salen de aquí
   Todos los enlaces de WhatsApp, teléfono y correo de la página
   se actualizan desde este objeto. Cambie solo estos valores.
   ============================================================ */
const CONFIG = {
  whatsapp: '584145082999',            // Código de país + número, solo dígitos
  whatsappTexto: '+58 414-508-2999',   // Cómo se muestra el número en pantalla
  telefono: '+584145082999',           // Número para enlace tel:
  telefonoTexto: '+58 414-508-2999',   // Cómo se muestra el teléfono
  telefono2: '+584245925798',          // Segundo número para enlace tel:
  telefono2Texto: '+58 424-592-5798',  // Cómo se muestra el segundo teléfono
  correo: 'proyectos@condifaca.com',   // Correo de contacto
  gemacaWeb: 'https://gemaca.com',     // Web de GEMACA. Vacío = se oculta el enlace
  mensajeWa: 'Hola, Constructora Difa. Quisiera información sobre un proyecto hidráulico/industrial.'
};

{
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const waLink = (txt) => 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(txt);

  // 1. Aplicar datos de contacto
  $$('[data-wa]').forEach(a => { a.href = waLink(CONFIG.mensajeWa); });
  $$('[data-wa-text]').forEach(e => { e.textContent = CONFIG.whatsappTexto; });
  $$('[data-phone]').forEach(a => { a.href = 'tel:' + CONFIG.telefono; });
  $$('[data-phone-text]').forEach(e => { e.textContent = CONFIG.telefonoTexto; });
  $$('[data-email]').forEach(a => { a.href = 'mailto:' + CONFIG.correo; });
  $$('[data-email-text]').forEach(e => { e.textContent = CONFIG.correo; });
  $$('[data-phone2]').forEach(a => { a.href = 'tel:' + CONFIG.telefono2; });
  $$('[data-phone2-text]').forEach(e => { e.textContent = CONFIG.telefono2Texto; });
  $$('[data-gemaca]').forEach(a => {
    if (CONFIG.gemacaWeb) {
      a.href = CONFIG.gemacaWeb;
      a.textContent = CONFIG.gemacaWeb.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
    } else {
      a.hidden = true;
    }
  });

  // 2. Header: sombra al hacer scroll y menú móvil
  const header = $('.top');
  const menuBtn = $('.menu-btn');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const closeMenu = () => {
    document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir menú');
  };
  menuBtn.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  $$('.nav a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) closeMenu(); });

  // 3. Aparición suave de bloques
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); revealObserver.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; revealObserver.observe(el); });
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  // 4. Formulario de cotización: valida y arma el mensaje para WhatsApp o correo
  const form = $('#quote');
  const done = $('#done');
  let lastMessage = '';

  const setError = (input, msg) => {
    const box = input.closest('.f');
    box.classList.toggle('bad', !!msg);
    const err = $('.err', box);
    if (err) err.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };

  const validate = () => {
    let firstBad = null;
    $$('input[required], select[required]', form).forEach(inp => {
      if (inp.type === 'radio') return;
      const v = inp.value.trim();
      let msg = '';
      if (!v) msg = 'Campo obligatorio.';
      else if (inp.id === 'telefono' && v.replace(/\D/g, '').length < 10) msg = 'Indique un teléfono válido con código de área.';
      setError(inp, msg);
      if (msg && !firstBad) firstBad = inp;
    });
    const mail = $('#correo');
    const mv = mail.value.trim();
    const mailMsg = mv && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mv) ? 'Revise el formato del correo.' : '';
    setError(mail, mailMsg);
    if (mailMsg && !firstBad) firstBad = mail;
    return firstBad;
  };

  $$('input, select, textarea', form).forEach(inp => {
    inp.addEventListener('input', () => { if (inp.closest('.f')?.classList.contains('bad')) validate(); });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = validate();
    if (bad) { bad.focus(); done.classList.remove('show'); return; }

    const d = Object.fromEntries(new FormData(form).entries());
    const lines = [
      'Solicitud de ' + d.tipo.toLowerCase() + ' – Constructora Difa C.A.',
      '',
      'Nombre: ' + d.nombre.trim(),
      'Empresa: ' + d.empresa.trim(),
      'Teléfono: ' + d.telefono.trim(),
      d.correo.trim() ? 'Correo: ' + d.correo.trim() : '',
      'Tipo de obra: ' + d.servicio,
      'Ubicación: ' + d.ubicacion.trim(),
      d.detalle.trim() ? '\nDescripción:\n' + d.detalle.trim() : ''
    ].filter(Boolean);
    lastMessage = lines.join('\n');

    $('#sendWa').href = waLink(lastMessage);
    $('#sendMail').href = 'mailto:' + CONFIG.correo +
      '?subject=' + encodeURIComponent('Solicitud de ' + d.tipo.toLowerCase() + ' – ' + d.empresa.trim()) +
      '&body=' + encodeURIComponent(lastMessage);

    done.classList.add('show');
    done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  });

  $('#copyMsg').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(lastMessage);
      btn.textContent = 'Texto copiado';
    } catch (err) {
      btn.textContent = 'No se pudo copiar';
    }
    setTimeout(() => { btn.textContent = 'Copiar texto'; }, 2200);
  });
}
