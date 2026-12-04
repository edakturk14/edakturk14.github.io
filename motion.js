(() => {
  // Touch gets the same full-color preview as hover, without intercepting links.
  document.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
    const target = event.target.closest('.home-project, .work-page .card, .home-portrait');
    document.querySelectorAll('.image-active').forEach(element => {
      if (element !== target) element.classList.remove('image-active');
    });
    target?.classList.toggle('image-active');
  });
  function connectMotion({navigation = false, restoring = false} = {}) {
    // Services share the page entrance, but never animate individual cards.
    const staticServices = Boolean(document.querySelector('.work-with-me'));
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches || !('IntersectionObserver' in window)) return () => {};
    const events = new AbortController();
    const targets = staticServices ? [] : [...document.querySelectorAll([
      '.home-intro > .eyebrow', '.home-intro > h1', '.home-intro .bio > p', '.home-links', '.home-history',
      '.home-work-heading', '.home-project', '.home-writing-row',
      '.home-background > .home-section-title', '.home-portrait', '.home-background > .bio', '.home-contact',
      '.experience-intro', '.experience-role', '.education-section',
      '.gallery-heading:not(.sr-only)', '.work-group-title', '.card',
      '.services-header', '.service-card', '.testimonials-header', '.services-contact'
    ].join(','))];
    const reveal = (element, instant = false) => {
      if (instant) element.classList.add('reveal-instant');
      element.classList.add('is-revealed');
      observer.unobserve(element);
    };
    const observer = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach((entry, index) => {
        entry.target.style.setProperty('--reveal-delay', `${Math.min(index, 3) * 100}ms`);
        reveal(entry.target);
      });
    }, {threshold:.08, rootMargin:'0px 0px -64px 0px'});
    const fragment = document.querySelector(':target');
    targets.forEach(element => {
      element.classList.add('reveal');
      const rect = element.getBoundingClientRect();
      // Fragment/history positions must never depend on a reveal's transform.
      if (restoring || element === fragment || element.contains(fragment)) reveal(element, true);
      else if (navigation && rect.top < window.innerHeight && rect.bottom > 0) reveal(element);
      else observer.observe(element);
    });
    document.documentElement.classList.add('motion-ready');
    const main = document.querySelector('#main');
    const entrance = navigation && !restoring && !fragment && typeof main.animate === 'function' ? main.animate([
      {opacity:0, transform:'translateY(4px)'}, {opacity:1, transform:'none'}
    ], {duration:320, easing:'ease-out'}) : null;
    document.addEventListener('focusin', event => {
      const target = event.target.closest('.reveal');
      if (target) reveal(target, true);
    }, {signal:events.signal});
    const showAll = () => {
      document.documentElement.classList.remove('motion-ready');
      observer.disconnect();
      entrance?.cancel();
    };
    preference.addEventListener('change', event => {if (event.matches) showAll();}, {signal:events.signal});
    window.addEventListener('pageshow', event => {if (event.persisted) showAll();}, {signal:events.signal});
    return () => {events.abort(); showAll();};
  }
  let cleanup = connectMotion();
  document.addEventListener('site:before-render', () => cleanup());
  document.addEventListener('site:page-ready', event => {cleanup = connectMotion(event.detail);});
})();
