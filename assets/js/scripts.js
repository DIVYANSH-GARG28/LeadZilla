(() => {
  const menuButton = document.querySelector('.menu-button');
  const navLinks = document.querySelector('.nav-links');

  menuButton?.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('mobile-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  const cursor = document.querySelector('.custom-cursor');
  const supportsCustomCursor = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!cursor || !supportsCustomCursor || prefersReducedMotion) return;

  window.addEventListener('pointermove', (event) => {
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    cursor.classList.add('visible');
    document.body.classList.add('custom-cursor-active');
  }, { passive: true });

  document.addEventListener('pointerleave', () => cursor.classList.remove('visible'));
  document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));

  document.querySelectorAll('a, button, input, textarea, select, label').forEach((item) => {
    item.addEventListener('pointerenter', () => cursor.classList.add('is-link'));
    item.addEventListener('pointerleave', () => cursor.classList.remove('is-link'));
  });
})();
