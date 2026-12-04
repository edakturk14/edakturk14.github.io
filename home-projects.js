(() => {
  function connectProjects() {
    const root = document.querySelector('[data-project-showcase]');
    if (!root) return () => {};
    const buttons = [...root.querySelectorAll('[data-project-select]')];
    const cards = [...root.querySelectorAll('[data-project-card]')];
    const panels = [...root.querySelectorAll('[data-project-panel]')];
    const preview = root.querySelector('[data-project-preview]');
    const status = root.querySelector('[data-project-status]');
    const wide = window.matchMedia('(min-width: 1100px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    const options = {signal:events.signal};
    let selected = 0;
    function select(index, animate = true) {
      selected = index;
      buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)));
      panels.forEach((panel,i) => {panel.hidden = i !== index;});
      const image = panels[index].querySelector('img');
      if (animate && !reduced.matches && typeof image.animate === 'function') {
        image.animate([{opacity:.45},{opacity:1}], {duration:180,easing:'ease-out'});
      }
      status.textContent = buttons[index].querySelector('[data-project-name]').textContent + ' preview selected.';
    }
    function layout() {
      const focused = buttons.indexOf(document.activeElement);
      root.classList.toggle('is-interactive', wide.matches);
      preview.hidden = !wide.matches;
      buttons.forEach((button,i) => {
        button.hidden = !wide.matches;
        cards[i].querySelector('[data-project-static]').hidden = wide.matches;
      });
      if (!wide.matches && focused !== -1) cards[focused].querySelector('a').focus();
    }
    buttons.forEach((button,index) => {
      button.addEventListener('click', () => select(index), options);
      button.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        // DOM order follows each text column; arrow keys follow the visual grid.
        const targets = {ArrowLeft:index>=2?index-2:index,ArrowRight:index<2?index+2:index,ArrowUp:index%2?index-1:index,ArrowDown:index%2?index:index+1,Home:0,End:buttons.length-1};
        if (!(event.key in targets)) return;
        event.preventDefault();
        const target = Math.max(0,Math.min(buttons.length-1,targets[event.key]));
        buttons[target].focus();
        select(target);
      }, options);
    });
    wide.addEventListener('change', layout, options);
    select(selected, false);
    layout();
    return () => events.abort();
  }
  let cleanup = connectProjects();
  document.addEventListener('site:before-render', () => cleanup());
  document.addEventListener('site:page-ready', () => {cleanup = connectProjects();});
})();
