import { startSnowfold } from './snowfold.js';
import { drawSpecimen } from './specimen.js';

const $ = id => document.getElementById(id);
const pad = $('pad');
const sample = $('specimen');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let showCrystal = true;
let restoreTimer;
let stop = startSnowfold({ drawSurface: pad });
let pointer;
const redraw = () => drawSpecimen(sample, showCrystal);
new ResizeObserver(redraw).observe(pad);

function resetPad() {
  clearTimeout(restoreTimer);
  pointer = undefined;
  showCrystal = true;
  redraw();
}
pad.addEventListener('pointerdown', event => {
  if (!stop || !event.isPrimary || event.button !== 0) return;
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, drawn: false };
  clearTimeout(restoreTimer);
  showCrystal = false;
  redraw();
});
function trackStroke(event) {
  if (event.pointerId !== pointer?.id) return;
  if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) >= 2) pointer.drawn = true;
}
pad.addEventListener('pointermove', trackStroke);
function finishSketch(event) {
  if (event.pointerId !== pointer?.id) return;
  trackStroke(event);
  const completed = event.type === 'pointerup' && pointer.drawn;
  pointer = undefined;
  if (!completed) resetPad();
  else if (!motion.matches) restoreTimer = setTimeout(resetPad, 900);
}
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  pad.addEventListener(name, finishSketch);
}

function displayState() {
  const paused = !stop;
  $('motion-label').textContent = paused ? 'Resume snow' : 'Pause snow';
  $('motion').querySelector('.motion-icon').textContent = paused ? '▷' : 'Ⅱ';
  document.querySelector('.live').lastChild.textContent = paused ? ' Paused' : ' Live';
  $('pad-help').textContent = paused ? 'Resume snow to use the sketchpad.'
    : motion.matches ? 'Reduced motion is on. Draw a crystal to keep it still.'
    : 'Drag to draw a branch. Lift to release.';
}
$('motion').addEventListener('click', () => {
  if (stop) {
    stop();
    stop = undefined;
  } else stop = startSnowfold({ drawSurface: pad });
  resetPad();
  displayState();
});
motion.addEventListener('change', () => { resetPad(); displayState(); });
displayState();

const plainExample = $('example').textContent;
const reactExample = `import { useEffect } from 'react';
import { startSnowfold } from 'snowfold';

export function Snowfall() {
  useEffect(() => startSnowfold(), []);
  return null;
}`;
const agentPrompt = `Add Snowfold's drifting snow to this website. Inspect the project and follow its existing conventions. For a bundled app, run npm install snowfold and import { startSnowfold } from 'snowfold'. Start it once when the page mounts. In React, call useEffect(() => startSnowfold(), []) inside a client component mounted in the main layout. For plain HTML without a bundler, download https://pratik02-07.github.io/snowfold/snowfold.js beside the HTML file and import startSnowfold from './snowfold.js' in a module script. Preserve the built-in reduced-motion behavior and call the returned cleanup function on unmount. Verify that links and scrolling still work.`;
function setExample(mode) {
  const react = mode === 'react';
  const agent = mode === 'agent';
  $('agent-mode').setAttribute('aria-pressed', String(agent));
  $('agent-help').hidden = !agent;
  $('example').parentElement.style.whiteSpace = agent ? 'pre-wrap' : 'pre';
  $('js-mode').setAttribute('aria-pressed', String(!react && !agent));
  $('react-mode').setAttribute('aria-pressed', String(react));
  $('plain-instructions').hidden = react || agent;
  $('react-instructions').hidden = !react;
  $('example').textContent = agent ? agentPrompt : react ? reactExample : plainExample;
}
$('js-mode').addEventListener('click', () => setExample('js'));
$('react-mode').addEventListener('click', () => setExample('react'));

$('agent-mode').addEventListener('click', () => setExample('agent'));

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const code = $(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Selected';
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 1700);
  });
}
