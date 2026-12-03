const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const source = readFileSync(require('node:path').join(__dirname, '../home-projects.js'), 'utf8');

function setup({reduced = false, desktop = false} = {}) {
  const document = new EventTarget();
  const window = new EventTarget();
  window.matchMedia = () => ({matches:reduced});
  function button() {
    const element = new EventTarget();
    const attributes = new Map();
    element.disabled = false;
    element.setAttribute = (name, value) => attributes.set(name, value);
    element.getAttribute = name => attributes.get(name);
    element.focus = () => {document.activeElement = element;};
    return element;
  }
  const previous = button();
  const next = button();
  const status = {};
  const controls = {querySelector: selector => ({
    '[data-project-previous]':previous,
    '[data-project-next]':next,
    '[data-project-status]':status
  })[selector]};
  const gallery = new EventTarget();
  Object.assign(gallery, {scrollLeft:0, scrollWidth:desktop ? 1200 : 966, clientWidth:desktop ? 1200 : 342});
  const focused = [];
  gallery.querySelectorAll = () => [0, 328, 656].map((offsetLeft, index) => ({
    offsetLeft, querySelector:() => ({focus:() => focused.push(index)})
  }));
  const moves = [];
  gallery.scrollTo = options => {
    moves.push(options);
    gallery.scrollLeft = options.left;
    gallery.dispatchEvent(new Event('scroll'));
  };
  document.getElementById = () => gallery;
  document.querySelector = () => controls;
  vm.runInNewContext(source, {document, window, AbortController});
  const click = button => button.dispatchEvent(new Event('click'));
  function key(key, extras = {}) {
    const event = new Event('keydown', {cancelable:true});
    Object.assign(event, {key, ...extras});
    gallery.dispatchEvent(event);
    return event;
  }
  return {document, window, previous, next, controls, status, gallery, moves, focused, click, key};
}

test('mobile gallery stays still until interaction, advances through all projects, and stops at either end', () => {
  const s = setup();
  assert.equal(s.moves.length, 0);
  assert.equal(s.controls.hidden, false);
  assert.equal(s.previous.getAttribute('aria-disabled'), 'true');
  assert.equal(s.next.getAttribute('aria-disabled'), 'false');
  s.click(s.next);
  assert.equal(s.gallery.scrollLeft, 328);
  assert.equal(s.status.textContent, 'Project 2 of 3');
  s.click(s.next);
  assert.equal(s.gallery.scrollLeft, 624);
  assert.equal(s.next.getAttribute('aria-disabled'), 'true');
  assert.equal(s.status.textContent, 'Project 3 of 3');
  s.key('ArrowRight');
  assert.equal(s.gallery.scrollLeft, 624);
  s.click(s.previous);
  s.click(s.previous);
  assert.equal(s.gallery.scrollLeft, 0);
  assert.equal(s.previous.getAttribute('aria-disabled'), 'true');
});

test('endpoint controls remain focusable and announce unavailable navigation without responding to activation', () => {
  const s = setup();
  s.next.focus();
  s.click(s.next);
  s.click(s.next);
  assert.equal(s.next.disabled, false);
  assert.equal(s.next.getAttribute('aria-disabled'), 'true');
  assert.equal(s.document.activeElement, s.next);
  const moveCount = s.moves.length;
  s.click(s.next);
  assert.equal(s.moves.length, moveCount);
  s.previous.focus();
  s.click(s.previous);
  s.click(s.previous);
  assert.equal(s.previous.disabled, false);
  assert.equal(s.previous.getAttribute('aria-disabled'), 'true');
  assert.equal(s.document.activeElement, s.previous);
});

test('arrow and boundary keys work without motion for reduced-motion users; modified keys remain native', () => {
  const s = setup({reduced:true});
  assert.equal(s.key('ArrowRight').defaultPrevented, true);
  assert.equal(s.focused.at(-1), 1);
  assert.equal(s.moves.at(-1).behavior, 'auto');
  s.key('End');
  assert.equal(s.gallery.scrollLeft, 624);
  assert.equal(s.focused.at(-1), 2);
  s.key('Home');
  assert.equal(s.gallery.scrollLeft, 0);
  assert.equal(s.key('ArrowRight', {ctrlKey:true}).defaultPrevented, false);
  assert.equal(s.gallery.scrollLeft, 0);
});

test('controls appear only when the projects overflow and respond to viewport resizing', () => {
  const s = setup({desktop:true});
  assert.equal(s.controls.hidden, true);
  assert.equal(s.key('ArrowRight').defaultPrevented, false);
  s.gallery.clientWidth = 342;
  s.window.dispatchEvent(new Event('resize'));
  assert.equal(s.controls.hidden, false);
});

test('soft navigation removes old handlers and reconnects only once when returning home', () => {
  const s = setup();
  s.document.dispatchEvent(new Event('site:before-render'));
  s.click(s.next);
  assert.equal(s.moves.length, 0);
  s.document.dispatchEvent(new Event('site:page-ready'));
  s.click(s.next);
  assert.equal(s.moves.length, 1);
  assert.equal(s.gallery.scrollLeft, 328);
});
