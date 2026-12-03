(() => {
  function connectProjects() {
    const gallery = document.getElementById('home-projects');
    const controls = document.querySelector('.home-gallery-controls');
    if (!gallery || !controls) return () => {};
    const cards = [...gallery.querySelectorAll('.home-project')];
    const previous = controls.querySelector('[data-project-previous]');
    const next = controls.querySelector('[data-project-next]');
    const status = controls.querySelector('[data-project-status]');
    const events = new AbortController();
    const options = {signal:events.signal};
    const positions = () => cards.map(card => card.offsetLeft - cards[0].offsetLeft);
    const current = () => positions().reduce((nearest, left, index, offsets) =>
      Math.abs(left - gallery.scrollLeft) < Math.abs(offsets[nearest] - gallery.scrollLeft) ? index : nearest, 0);
    function update() {
      const maximum = gallery.scrollWidth - gallery.clientWidth;
      controls.hidden = maximum <= 1;
      previous.setAttribute('aria-disabled', String(gallery.scrollLeft <= 1));
      next.setAttribute('aria-disabled', String(gallery.scrollLeft >= maximum - 1));
      status.textContent = `Project ${current() + 1} of ${cards.length}`;
    }
    function show(index) {
      const target = Math.max(0, Math.min(cards.length - 1, index));
      gallery.scrollTo({
        left:Math.min(positions()[target], gallery.scrollWidth - gallery.clientWidth),
        behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
    }
    previous.addEventListener('click', () => {
      if (previous.getAttribute('aria-disabled') !== 'true') show(current() - 1);
    }, options);
    next.addEventListener('click', () => {
      if (next.getAttribute('aria-disabled') !== 'true') show(current() + 1);
    }, options);
    gallery.addEventListener('scroll', update, {...options, passive:true});
    gallery.addEventListener('keydown', event => {
      if (controls.hidden || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const targets = {ArrowLeft:current() - 1, ArrowRight:current() + 1, Home:0, End:cards.length - 1};
      if (!(event.key in targets)) return;
      event.preventDefault();
      const index = Math.max(0, Math.min(cards.length - 1, targets[event.key]));
      cards[index].querySelector('a').focus();
      show(index);
    }, options);
    window.addEventListener('resize', update, options);
    update();
    return () => events.abort();
  }
  let cleanup = connectProjects();
  document.addEventListener('site:before-render', () => cleanup());
  document.addEventListener('site:page-ready', () => {cleanup = connectProjects();});
})();
