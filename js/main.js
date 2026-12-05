/**
 * ==========================================================================
 * CONFIGURACIÓN GLOBAL Y FUNCIONALIDAD COMÚN
 * Edita SITE_CONFIG para actualizar WhatsApp, marca y enlaces sociales
 * en todo el sitio de forma centralizada.
 * ==========================================================================
 */

window.SITE_CONFIG = {
  brandName: 'EvmWeb',
  // Reemplaza por tu número completo con código de país (sin +, espacios ni guiones)
  whatsappNumber: '5491100000000',
  defaultWhatsappMessage:
    'Hola EvmWeb, vi tu web y quiero asesoramiento sobre desarrollo web y automatizaciones con n8n.',
  email: 'contacto@evmweb.com.ar',
  formspreeEndpoint: 'https://formspree.io/f/xyejywpv'
};

/**
 * Construye una URL oficial de WhatsApp con mensaje prearmado y codificado.
 * @param {string} message
 * @returns {string}
 */
window.buildWhatsAppUrl = function buildWhatsAppUrl(message) {
  const number = window.SITE_CONFIG.whatsappNumber;
  const text = encodeURIComponent(message || window.SITE_CONFIG.defaultWhatsappMessage);
  return `https://wa.me/${number}?text=${text}`;
};

document.addEventListener('DOMContentLoaded', () => {
  // Activa animaciones progresivas solo si JS está disponible
  document.documentElement.classList.add('js-ready');

  initMobileNavigation();
  hydrateWhatsAppLinks();
  initProjectFilters();
  initScrollReveal();
  updateCopyrightYear();
});

/**
 * Menú móvil accesible con soporte de teclado (Escape) y ARIA.
 */
function initMobileNavigation() {
  const toggleBtn = document.querySelector('[data-nav-toggle]');
  const nav = document.getElementById('primary-navigation');
  if (!toggleBtn || !nav) return;

  const setExpanded = (isOpen) => {
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.setAttribute('aria-label', isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    nav.classList.toggle('is-open', isOpen);
  };

  toggleBtn.addEventListener('click', () => {
    const isCurrentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setExpanded(!isCurrentlyOpen);
  });

  // Cierra el menú al elegir un enlace en móvil
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setExpanded(false));
  });

  // Cierra el menú al presionar Escape
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setExpanded(false);
      toggleBtn.focus();
    }
  });

  // Resetea estado si se redimensiona a escritorio
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 960 && nav.classList.contains('is-open')) {
      setExpanded(false);
    }
  });
}

/**
 * Hidrata dinámicamente todos los botones de WhatsApp según su contexto:
 * - [data-wa-project="Nombre del Proyecto"] -> mensaje específico del proyecto
 * - [data-wa-message="Texto personalizado"] -> mensaje directo personalizado
 */
function hydrateWhatsAppLinks() {
  const brand = window.SITE_CONFIG.brandName;

  document.querySelectorAll('[data-wa-project]').forEach((link) => {
    const projectName = link.getAttribute('data-wa-project');
    const msg = `Hola ${brand}, vi el caso "${projectName}" en su web y quiero implementar algo similar para mi negocio.`;
    link.setAttribute('href', window.buildWhatsAppUrl(msg));
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });

  document.querySelectorAll('[data-wa-message]').forEach((link) => {
    const customMsg = link.getAttribute('data-wa-message');
    link.setAttribute('href', window.buildWhatsAppUrl(customMsg));
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });
}

/**
 * Filtros interactivos por categoría en la página de Proyectos / Demos.
 */
function initProjectFilters() {
  const filterButtons = document.querySelectorAll('[data-filter]');
  const projectCards = document.querySelectorAll('[data-category]');
  const liveRegion = document.getElementById('projects-filter-status');

  if (!filterButtons.length || !projectCards.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-filter');

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      let visibleCount = 0;
      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const matches = selected === 'all' || category === selected;
        card.hidden = !matches;
        if (matches) visibleCount += 1;
      });

      if (liveRegion) {
        liveRegion.textContent = `Mostrando ${visibleCount} proyecto${visibleCount === 1 ? '' : 's'}.`;
      }
    });
  });
}

/**
 * Revelado progresivo de secciones al entrar en pantalla.
 */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/**
 * Mantiene actualizado el año en el footer automáticamente.
 */
function updateCopyrightYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
