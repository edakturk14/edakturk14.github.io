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
    // Only the services heading enters; preserve the cards' existing hover motion.
    const staticServices = Boolean(document.querySelector('.work-with-me'));
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches || !('IntersectionObserver' in window)) return () => {};
    // Preserve the heading's exact text, spaces and serif emphasis. Without JS
    // (or motion support), the original, fully visible heading is untouched.
    const heading = document.querySelector('.home-intro > h1');
    if (heading && !heading.querySelector('.hero-word')) {
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      let wordIndex = 0;
      nodes.forEach(node => {
        const fragment = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) fragment.append(document.createTextNode(part));
          else {
            const word = document.createElement('span');
            word.className = 'hero-word';
            word.textContent = part;
            word.style.setProperty('--word-index', wordIndex++);
            fragment.append(word);
          }
        });
        node.replaceWith(fragment);
      });
    }
    const events = new AbortController();
    const heroWords = [...(heading?.querySelectorAll('.hero-word') || [])];
    let heroTimer;
    const settleHeading = () => {
      heading?.classList.add('hero-settled');
      if (heroTimer !== undefined) clearTimeout(heroTimer);
      heroTimer = undefined;
    };
    // Inline blocks are only needed during the entrance. Keeping them afterward
    // splits Chromium's native Find into single-word search blocks.
    heading?.addEventListener('animationend', event => {
      if (event.animationName === 'hero-word-enter' && event.target === heroWords.at(-1)) settleHeading();
    }, {signal:events.signal});
    const targets = [...document.querySelectorAll(staticServices ? '.services-header' : [
      '.home-intro > .eyebrow', '.home-intro > h1', '.home-intro .bio > p', '.home-links', '.home-history',
      '.home-work-heading', '.home-project', '.home-writing-row', '.writing-row',
      '.home-background > .home-section-title', '.home-portrait', '.home-background > .bio', '.home-contact',
      '.experience-intro', '.experience-role', '.education-section',
      '.gallery-heading:not(.sr-only)', '.writing-heading', '.work-heading', '.work-group-title', '.card'
    ].join(','))];
    const reveal = (element, instant = false) => {
      if (instant) element.classList.add('reveal-instant');
      element.classList.add('is-revealed');
      if (element === heading) {
        if (instant) settleHeading();
        else if (heroTimer === undefined) heroTimer = setTimeout(settleHeading, 850 + Math.max(0, heroWords.length - 1) * 80);
      }
      observer.unobserve(element);
    };
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a,b) => targets.indexOf(a.target) - targets.indexOf(b.target));
      const projects = visible.filter(entry => entry.target.matches('.home-project, .work-page .card'));
      const writing = visible.filter(entry => entry.target.matches('.home-writing-row, .writing-row'));
      visible.forEach((entry, index) => {
        const projectIndex = projects.indexOf(entry);
        const writingIndex = writing.indexOf(entry);
        // Home's three cards keep their order even if observer callbacks split
        // the grid across frames. Mobile cards still wait until scrolled into view.
        const homeIndex = entry.target.matches('.home-project')
          ? targets.filter(target => target.matches('.home-project')).indexOf(entry.target) : -1;
        const delay = homeIndex >= 0 ? homeIndex * 400
          : projectIndex >= 0 ? (projectIndex % 3) * 400
          : writingIndex >= 0 ? 200 + Math.min(writingIndex, 3) * 180
          : entry.target.matches('.home-portrait') ? 650 : Math.min(index, 3) * 120;
        entry.target.style.setProperty('--reveal-delay', `${delay}ms`);
        reveal(entry.target);
      });
    }, {threshold:.12, rootMargin:'0px 0px -8% 0px'});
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
      settleHeading();
      document.documentElement.classList.remove('motion-ready');
      observer.disconnect();
      entrance?.cancel();
    };
    preference.addEventListener('change', event => {if (event.matches) showAll();}, {signal:events.signal});
    window.addEventListener('pageshow', event => {if (event.persisted) showAll();}, {signal:events.signal});
    window.addEventListener('beforeprint', showAll, {signal:events.signal});
    return () => {events.abort(); showAll();};
  }
  let cleanup = connectMotion();
  document.addEventListener('site:before-render', () => cleanup());
  document.addEventListener('site:page-ready', event => {cleanup = connectMotion(event.detail);});
})();
