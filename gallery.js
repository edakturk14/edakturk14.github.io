'use strict';

// Old bookmarks still open the matching page and item. New links use real HTML routes.
function legacyDestination(hash) {
  if (hash === '#work-with-me') return '/work-with-me/';
  let [section, id] = hash.replace(/^#/, '').split('/');
  if (section === 'events' || section === 'photos') {
    const targets = {'ethgunu-stage':'card-ethgunu-stage', fireside:'card-fireside', volunteers:'card-ethgunu', cannes:'card-ethcc-intents'};
    return `/work/#${targets[id] || 'work-talks'}`;
  }
  const aliases = {talks:'work', 'other-work':'work', judging:'work', home:''};
  if (section === 'judging') id = 'judging';
  if (Object.hasOwn(aliases, section)) section = aliases[section];
  else if (!['experience', 'work', 'writing'].includes(section)) return null;
  return `/${section ? `${section}/` : ''}${id ? `#${section === 'experience' ? '' : 'card-'}${encodeURIComponent(id)}` : ''}`;
}

function restoreLegacyLink() {
  const destination = legacyDestination(location.hash);
  if (destination && destination !== `${location.pathname}${location.hash}`) location.replace(destination);
}

// Export only the pure route mapper for Node regression checks.
if (typeof module !== 'undefined') module.exports = {legacyDestination};
if (typeof document !== 'undefined') {
  restoreLegacyLink();
  window.addEventListener('hashchange', restoreLegacyLink);
  const $ = selector => document.querySelector(selector);
  const mobileViewport = window.matchMedia('(max-width: 700px)');
  const mobileMenu = $('.mobile-menu-toggle');
  const contactMenu = $('.header-contact');
  let contactHadFocusOnPointerDown = false;
  const themeControls = $('.theme-controls');

  // Keep theme controls in the top bar at every size; social links live below main.
  if (themeControls) $('.identity-actions').insertBefore(themeControls, mobileMenu);
  function setMobileMenu(open) {
    if (!open && contactMenu) contactMenu.open = false;
    $('.sidebar').dataset.menuOpen = String(open);
    mobileMenu.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.querySelector('path').setAttribute('d', open ? 'm5 5 10 10M5 15 15 5' : 'M3 7h14M3 13h14');
  }
  mobileMenu.addEventListener('click', () => setMobileMenu(mobileMenu.getAttribute('aria-expanded') !== 'true'));
  $('.skip-link')?.addEventListener('click', () => setMobileMenu(false));
  document.addEventListener('site:navigate', () => setMobileMenu(false));
  contactMenu?.addEventListener('focusout', event => {
    // Pointer dismissal waits for click so an in-flow menu cannot move its target mid-gesture.
    if (!contactHadFocusOnPointerDown && event.relatedTarget && !contactMenu.contains(event.relatedTarget)) contactMenu.open = false;
  });
  document.addEventListener('pointerdown', () => {
    contactHadFocusOnPointerDown = contactMenu?.contains(document.activeElement) ?? false;
  });
  document.addEventListener('keydown', event => {
    contactHadFocusOnPointerDown = false;
    if (event.key === 'Escape' && contactMenu?.open) {
      contactMenu.open = false;
      contactMenu.querySelector('summary').focus();
      return;
    }
    if (event.key === 'Escape' && mobileViewport.matches && mobileMenu.getAttribute('aria-expanded') === 'true') {
      setMobileMenu(false);
      mobileMenu.focus();
    }
  });
  document.addEventListener('click', event => {
    const focusMovedToPage = contactHadFocusOnPointerDown && document.activeElement === document.body;
    contactHadFocusOnPointerDown = false;
    if (!contactMenu?.open) return;
    if (contactMenu.contains(event.target) && !event.target.closest('a')) return;
    const focusWasInside = contactMenu.contains(document.activeElement) || focusMovedToPage;
    contactMenu.open = false;
    if (focusWasInside) contactMenu.querySelector('summary').focus();
  });
  mobileViewport.addEventListener('change', () => {
    setMobileMenu(false);
    if (!mobileViewport.matches && document.activeElement === mobileMenu) $('.name').focus();
  });
  document.documentElement.classList.add('enhanced');

}
