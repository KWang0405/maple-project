const words = ['predictive', 'price-based', 'plug-and-play'];
const word = document.querySelector('#word');
const buttons = [...document.querySelectorAll('.controls button:not(.pause)')];
const pause = document.querySelector('.pause');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let index = 0;
let length = 0;
let deleting = false;
let running = false;
let timer;

function renderWord() {
  word.textContent = words[index].slice(0, length);
  buttons.forEach((button, i) => {
    button.classList.toggle('current', i === index);
    button.setAttribute('aria-pressed', String(i === index));
  });
}

function typeNext() {
  if (!running) return;
  const target = words[index];
  length += deleting ? -1 : 1;
  renderWord();
  let delay = deleting ? 45 : 95;
  if (length === target.length) {
    deleting = true;
    delay = 1700;
  } else if (length === 0) {
    index = (index + 1) % words.length;
    deleting = false;
    delay = 230;
  }
  timer = setTimeout(typeNext, delay);
}

function setRunning(active) {
  clearTimeout(timer);
  running = active;
  word.classList.toggle('typing', active);
  pause.textContent = active ? 'Ⅱ' : '▷';
  pause.setAttribute('aria-label', active ? 'Pause typing' : 'Resume typing');
  if (active) timer = setTimeout(typeNext, 130);
}

function selectWord(i) {
  setRunning(false);
  index = i;
  length = words[i].length;
  deleting = true;
  renderWord();
}

buttons.forEach((button, i) => button.onclick = () => selectWord(i));
pause.onclick = () => setRunning(!running);
motion.addEventListener('change', () => { if (motion.matches) selectWord(index); });
if (motion.matches) selectWord(0);
else { renderWord(); setRunning(true); }
