/* =========================================================
   Trayecto México — Router SPA por hash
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