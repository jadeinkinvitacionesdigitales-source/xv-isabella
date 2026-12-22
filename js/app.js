(() => {
  const C = window.CONFIG || {};
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  /* Sobre de entrada y música */
  const intro = $('#intro'), video = $('#video-sobre'), audio = $('#audio'), bMusica = $('#boton-musica');
  let abierto = false;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { threshold: .08 });

  function entrar() {
    if (abierto) return;
    abierto = true;
    intro.classList.add('fuera');
    document.body.classList.remove('bloqueado');
    if (C.musica) bMusica.classList.add('visible');
    setTimeout(() => intro.remove(), 1300);
    $$('.revela').forEach(el => io.observe(el));
  }
  const sonar = () => audio.play().then(() => bMusica.classList.add('sonando')).catch(() => {});
  if (C.musica) audio.src = C.musica; else bMusica.hidden = true;

  $('#abrir').onclick = () => {
    $('#abrir').hidden = true;
    $('#saltar').hidden = false;
    if (C.musica) sonar();
    video.play().catch(entrar);
    setTimeout(entrar, 6000);
  };
  $('#saltar').onclick = entrar;
  video.addEventListener('ended', entrar);
  video.addEventListener('timeupdate', () => { if (video.duration && video.currentTime > video.duration - .9) entrar(); });
  bMusica.onclick = () => {
    if (audio.paused) sonar();
    else { audio.pause(); bMusica.classList.remove('sonando'); }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !audio.paused) { audio.pause(); audio.dataset.auto = '1'; }
    else if (!document.hidden && audio.dataset.auto) { delete audio.dataset.auto; sonar(); }
  });

  /* Cuenta regresiva */
  const meta = new Date(C.fechaEvento).getTime();
  function tic() {
    let r = Math.max(0, meta - Date.now()) / 1000;
    const d = Math.floor(r / 86400); r -= d * 86400;
    const h = Math.floor(r / 3600); r -= h * 3600;
    const m = Math.floor(r / 60);
    const v = { d, h, m, s: Math.floor(r - m * 60) };
    $$('[data-c]').forEach(el => el.textContent = v[el.dataset.c]);
  }
  tic(); setInterval(tic, 1000);

  /* Enlace personal ?n=Nombre&p=Puestos (lo crea panel.html) */
  const q = new URLSearchParams(location.search);
  const invitado = (q.get('n') || '').trim().slice(0, 100);
  const puestos = Math.min(20, Math.max(0, parseInt(q.get('p'), 10) || 0));
  if (invitado) $('#rName').value = $('#msgName').value = invitado;
  if (puestos) {
    const b = document.createElement('b'); b.textContent = puestos;
    $('#seatsNote').append(b, puestos === 1 ? ' puesto reservado en tu honor' : ' puestos reservados en tu honor');
    $('#seatsNote').hidden = false;
    $('#rPax').max = $('#rPax').value = puestos;
  }
  if (C.confirmarAntesDe) $('#aviso-fecha').textContent = 'Por favor confirma antes del ' + C.confirmarAntesDe + '.';

  /* Todo se envía por WhatsApp */
  const wa = txt => window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  const val = s => $(s).value.trim();

  /* Con Google Sheets conectado se guarda en la hoja (y sale en el panel); si no, va por WhatsApp */
  const SCRIPT = String((window.INVITACION || {}).scriptUrl || '').trim();
  async function guardar(datos, btn, aviso, listo) {
    btn.disabled = true; aviso.textContent = 'Enviando…';
    try {
      const r = await fetch(SCRIPT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(datos) });
      const j = await r.json(); if (!j.ok) throw new Error(j.error);
      aviso.textContent = listo;
    } catch (e) { aviso.textContent = 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.'; }
    btn.disabled = false;
  }

  $('#sendSong').onclick = () => {
    const s = val('#song');
    $('#songErr').textContent = s ? '' : 'Escribe una canción.';
    if (!s) return;
    if (SCRIPT) guardar({ action: 'cancion', cancion: s, nombre: invitado || val('#rName') }, $('#sendSong'), $('#songErr'), '¡Gracias! Tu canción quedó en la lista 🎶');
    else wa('🎶 Para la playlist de los XV de Isabella sugiero: ' + s);
  };
  $('#sendMsg').onclick = () => {
    const n = val('#msgName'), t = val('#msgText');
    $('#msgErr').textContent = t ? '' : 'Escribe tu mensaje.';
    if (t) wa('💌 Mensaje para Isabella' + (n ? ' de ' + n : '') + ':\n\n' + t);
  };
  $('#rsvp').onsubmit = ev => {
    ev.preventDefault();
    const n = val('#rName'), pax = Number(val('#rPax')), max = Number($('#rPax').max);
    const error = !n ? 'Escribe tu nombre y apellido.'
      : !(Number.isInteger(pax) && pax >= 1 && pax <= max) ? 'La cantidad de puestos debe ser de 1 a ' + max + '.' : '';
    $('#rErr').textContent = error;
    if (error) return;
    if (SCRIPT) guardar({ action: 'rsvp', nombre: n, asiste: 'si', personas: pax, puestos: puestos || '', invitado }, $('#rsvp button'), $('#rErr'), '¡Gracias! Tu asistencia quedó confirmada ✨');
    else wa('✨ Confirmo mi asistencia a los XV de Isabella.\nNombre: ' + n + '\nCantidad de puestos: ' + pax);
  };
})();
