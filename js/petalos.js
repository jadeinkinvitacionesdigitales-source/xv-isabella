/* Pétalos de rosa cayendo (canvas sobre la página; no bloquea los toques) */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas');
  cv.className = 'petalos'; cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  const g = cv.getContext('2d');
  const az = (a, b) => a + Math.random() * (b - a);

  // Cada color se dibuja una sola vez y luego se reutiliza
  const formas = [['#d3132f', '#7a0618'], ['#b50d26', '#520410'], ['#e8394e', '#8e0a1f']].map(([claro, oscuro]) => {
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const c = s.getContext('2d');
    const d = c.createRadialGradient(32, 58, 2, 32, 30, 36);
    d.addColorStop(0, oscuro); d.addColorStop(1, claro);
    c.fillStyle = d;
    c.beginPath();
    c.moveTo(32, 62);
    c.bezierCurveTo(4, 48, 0, 16, 18, 6);
    c.bezierCurveTo(26, 2, 30, 8, 32, 11);
    c.bezierCurveTo(36, 6, 44, 1, 52, 9);
    c.bezierCurveTo(66, 24, 56, 50, 32, 62);
    c.fill();
    return s;
  });

  let W, H, lista = [], antes = 0;
  const nuevo = arriba => ({
    x: az(0, W), y: arriba ? az(-H * .25, -30) : az(-30, H),
    t: az(15, 28), v: az(35, 75), deriva: az(-10, 16),
    vaiven: az(14, 40), fase: az(0, 7), giro: az(-1.2, 1.2), ang: az(0, 7), volteo: az(1, 2.6),
    f: formas[Math.floor(az(0, formas.length))]
  });
  function medir() {
    const r = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    const n = W < 600 ? 24 : 36;
    while (lista.length < n) lista.push(nuevo(false));
    lista.length = n;
  }
  function cuadro(ms) {
    const dt = Math.min((ms - antes) / 1000, .05); antes = ms;
    g.clearRect(0, 0, W, H);
    const zona = document.querySelector('.pergamino')?.getBoundingClientRect();
    lista.forEach((p, i) => {
      p.y += p.v * dt; p.x += p.deriva * dt; p.fase += dt * 1.4; p.ang += p.giro * dt;
      if (p.y > H + 30 || p.x < -60 || p.x > W + 60) { lista[i] = nuevo(true); return; }
      g.save();
      g.translate(p.x + Math.sin(p.fase) * p.vaiven, p.y);
      g.rotate(p.ang);
      g.scale(1, .35 + .65 * Math.abs(Math.cos(p.fase * p.volteo)));
      // Sobre la fecha y el lugar los pétalos se vuelven tenues
      g.globalAlpha = zona && p.y > zona.top && p.y < zona.bottom ? .2 : .88;
      g.drawImage(p.f, -p.t / 2, -p.t / 2, p.t, p.t);
      g.restore();
    });
    requestAnimationFrame(cuadro);
  }
  addEventListener('resize', medir);
  medir();
  requestAnimationFrame(ms => { antes = ms; cuadro(ms); });
})();
