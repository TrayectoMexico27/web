/* =========================================================
   Trayecto México — Router SPA por hash + Capa futurista
   ========================================================= */

const screens   = document.querySelectorAll('[data-screen]');
const menuLinks = document.querySelectorAll('[data-route]');
const menu      = document.getElementById('menu');
const tg        = document.getElementById('tg');
const dropdown  = document.querySelector('.dropdown');

function mostrarPantalla(nombre) {
  let encontrada = false;

  screens.forEach(sec => {
    const esActiva = sec.dataset.screen === nombre;
    sec.classList.toggle('activa', esActiva);
    if (esActiva) encontrada = true;
  });

  if (!encontrada) {
    document.querySelector('[data-screen="inicio"]').classList.add('activa');
    nombre = 'inicio';
  }

  menuLinks.forEach(a => {
    a.classList.toggle('activo', a.dataset.route === nombre);
  });

  menu.classList.remove('open');
  tg.setAttribute('aria-expanded', 'false');
  if (dropdown) dropdown.classList.remove('abierto');

  window.scrollTo({ top: 0, behavior: 'smooth' });
  document.title = 'Trayecto México | ' + capitalizar(nombre.replace('servicio-', 'Servicio '));
}

function rutaActual() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return hash || 'inicio';
}

function capitalizar(txt) {
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}

window.addEventListener('hashchange', () => {
  mostrarPantalla(rutaActual());
});

tg.addEventListener('click', () => {
  const abierto = menu.classList.toggle('open');
  tg.setAttribute('aria-expanded', abierto ? 'true' : 'false');
});

document.addEventListener('click', (e) => {
  if (!menu.contains(e.target) && !tg.contains(e.target)) {
    menu.classList.remove('open');
    tg.setAttribute('aria-expanded', 'false');
  }
});

/* Dropdown en móvil: tocar "Servicios" abre el submenú */
if (dropdown) {
  const toggle = dropdown.querySelector('.drop-toggle');
  toggle.addEventListener('click', (e) => {
    if (window.innerWidth <= 860) {
      e.preventDefault();
      dropdown.classList.toggle('abierto');
    }
  });
}

document.getElementById('year').textContent = new Date().getFullYear();

mostrarPantalla(rutaActual());


/* =========================================================
   CAPA FUTURISTA: red animada, revelado, spotlight, etc.
   ========================================================= */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Barra de progreso + header compacto */
const prog = document.getElementById('progreso');
const header = document.querySelector('.header');
if (prog && header) {
  addEventListener('scroll', () => {
    const h = document.documentElement;
    prog.style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + '%';
    header.classList.toggle('scrolled', h.scrollTop > 20);
  }, { passive: true });
}

/* Revelado escalonado al entrar en pantalla */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); }
}), { threshold: .12 });

function preparar() {
  document.querySelectorAll('.screen.activa').forEach(s => {
    s.querySelectorAll('.card,.srv-block,.srv-card,.mv,.list li,.obj-list li,.tabla-proceso tbody tr,.form,h2')
      .forEach((el, i) => {
        if (el.classList.contains('vis')) return;
        el.classList.add('rv');
        el.style.setProperty('--d', (i % 6) * 70 + 'ms');
        io.observe(el);
      });
  });
}
addEventListener('hashchange', () => setTimeout(preparar, 30));
preparar();

/* Spotlight que sigue al cursor en las tarjetas */
document.addEventListener('pointermove', e => {
  const t = e.target.closest('.card,.srv-block,.srv-card');
  if (!t) return;
  const r = t.getBoundingClientRect();
  t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  t.style.setProperty('--my', (e.clientY - r.top) + 'px');
});

/* Texto rotativo del hero */
const rota = document.getElementById('rota');
if (rota) {
  const w = ['Planificación', 'Estimación', 'Seguimiento', 'Control', 'Calidad'];
  let k = 0;
  setInterval(() => {
    rota.classList.add('out');
    setTimeout(() => {
      k = (k + 1) % w.length;
      rota.textContent = w[k];
      rota.classList.remove('out');
    }, 300);
  }, 2400);
}

/* Inclinación 3D del logo */
const logo = document.querySelector('.logo');
if (logo) {
  logo.parentElement.addEventListener('pointermove', e => {
    const r = logo.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    logo.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  });
  logo.parentElement.addEventListener('pointerleave', () => logo.style.transform = '');
}

/* Red de nodos conectados (canvas) — reacciona al mouse */
const cv = document.getElementById('red');
if (cv) {
  const c = cv.getContext('2d');
  let W, H, P = [], m = { x: -999, y: -999 };

  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    P = Array.from({ length: Math.round(Math.min(70, W / 18)) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - .5) * .35,
      vy: (Math.random() - .5) * .35,
      o: Math.random() < .18
    }));
  };
  fit();
  addEventListener('resize', fit);

  cv.parentElement.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    m.x = e.clientX - r.left;
    m.y = e.clientY - r.top;
  });

  (function loop() {
    const inicio = document.getElementById('inicio');
    if (inicio && inicio.classList.contains('activa')) {
      if (cv.clientWidth !== W || cv.clientHeight !== H) fit();
      c.clearRect(0, 0, W, H);
      P.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        const dm = Math.hypot(p.x - m.x, p.y - m.y);
        if (dm < 120) {
          p.x += (p.x - m.x) / dm * 1.2;
          p.y += (p.y - m.y) / dm * 1.2;
        }
        for (let j = i + 1; j < P.length; j++) {
          const q = P[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 130) {
            c.strokeStyle = `rgba(${p.o || q.o ? '242,163,58' : '127,178,255'},${(1 - d / 130) * .45})`;
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(p.x, p.y);
            c.lineTo(q.x, q.y);
            c.stroke();
          }
        }
        c.fillStyle = p.o ? '#f2a33a' : '#9cc0ff';
        c.shadowColor = c.fillStyle;
        c.shadowBlur = p.o ? 12 : 6;
        c.beginPath();
        c.arc(p.x, p.y, p.o ? 2.6 : 1.8, 0, 7);
        c.fill();
        c.shadowBlur = 0;
      });
    }
    requestAnimationFrame(loop);
  })();
}

/* =========================================================
   FORMULARIO: envío directo (sin abrir el correo del usuario)
   Servicio: FormSubmit (funciona en GitHub Pages, sin backend)
   ========================================================= */
const form = document.getElementById('form-contacto');
if (form) {
  const estado = document.getElementById('form-estado');
  const btn = form.querySelector('button[type="submit"]');
  const txtBtn = btn.textContent;
  const mostrar = (cls, html) => { estado.className = 'estado ' + cls; estado.innerHTML = html; };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    btn.disabled = true; btn.innerHTML = '<span class="spin"></span>Enviando…';
    estado.className = 'estado';
    try {
      const r = await fetch('https://formsubmit.co/ajax/trayectomexicomx@gmail.com', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && String(d.success) !== 'false') {
        mostrar('ok', '✓ ¡Mensaje enviado! Gracias por escribirnos, te responderemos muy pronto.');
        form.reset();
      } else { throw new Error(d.message || 'Error de envío'); }
    } catch (err) {
      mostrar('err', 'No pudimos enviar el mensaje. Inténtalo de nuevo o escríbenos a <a href="mailto:trayectomexicomx@gmail.com">trayectomexicomx@gmail.com</a>.');
    } finally { btn.disabled = false; btn.textContent = txtBtn; }
  });
}
