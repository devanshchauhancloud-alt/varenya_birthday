const scenes = [...document.querySelectorAll('.scene')];
const progress = document.querySelector('.progress-fill');
const stepLabel = document.querySelector('.step-label');
const labels = ['A little birthday surprise', 'Pop the balloons', 'The big news!', 'One more wish…', 'Save the date'];
let current = 0;
const parade = document.querySelector('.character-parade');
const topper = document.querySelector('.cake-topper');
const chase = document.querySelector('.chase-track');
const playground = document.querySelector('.chase-playground');
const experience = document.querySelector('.experience');
if (playground) { experience.appendChild(playground); playground.setAttribute('aria-hidden', 'true'); }
const soundToggle = document.querySelector('.sound-toggle');
let soundEnabled = true;
let audioContext;
let musicStarted = false;
let musicTimer;
const activeSounds = new Set();
function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!soundEnabled || !AudioContextClass) return null;
  audioContext ||= new AudioContextClass();
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}
function playTone(frequency, startAt, duration, waveform = 'sine', volume = 0.04, endFrequency = frequency) {
  const context = getAudioContext();
  if (!context) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), startAt + duration);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.onended = () => activeSounds.delete(oscillator);
  activeSounds.add(oscillator);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.02);
}
function playNoise(duration, cutoff, volume) {
  const context = getAudioContext();
  if (!context) return;
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  gain.gain.setValueAtTime(volume, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
  source.buffer = buffer;
  source.connect(filter).connect(gain).connect(context.destination);
  source.onended = () => activeSounds.delete(source);
  activeSounds.add(source);
  source.start();
}
function playClap() {
  const context = getAudioContext();
  if (!context) return;
  playNoise(.09, 3800, .12);
  playTone(260, context.currentTime, .09, "triangle", .055, 85);
}
function playStartTune() {
  const context = getAudioContext();
  if (!context) return;
  const notes = [[659,0,.17],[784,.18,.17],[988,.36,.23],[784,.62,.17],[1047,.81,.36],[988,1.2,.18],[1319,1.42,.48]];
  notes.forEach(([hz, offset, length]) => playTone(hz, context.currentTime + offset, length, 'triangle', .035));
}
function playPartyMusic() {
  if (!soundEnabled || !musicStarted) return;
  const context = getAudioContext();
  if (!context) return;
  const lead = [[659,0,.14],[784,.17,.14],[988,.34,.18],[1319,.62,.24],[1175,.98,.12],[1047,1.15,.2],[784,1.47,.14],[988,1.65,.16],[1568,1.88,.3],[1319,2.3,.16],[1047,2.52,.16],[1319,2.74,.3],[988,3.15,.2],[1175,3.4,.22],[1568,3.75,.42]];
  const bass = [[196,0,.28],[196,.5,.24],[261,1,.26],[261,1.5,.26],[220,2,.26],[220,2.5,.26],[174,3,.26],[196,3.5,.4]];
  const sparkle = [[1047,.08,.18],[1175,.5,.18],[1319,1,.2],[1568,1.7,.26],[1319,2.3,.18],[1568,3,.22],[1760,3.55,.28]];
  lead.forEach(([hz, offset, length]) => playTone(hz, context.currentTime + offset, length, 'triangle', .024));
  bass.forEach(([hz, offset, length]) => playTone(hz, context.currentTime + offset, length, 'sine', .026));
  sparkle.forEach(([hz, offset, length]) => playTone(hz, context.currentTime + offset, length, 'sine', .009));
  musicTimer = window.setTimeout(playPartyMusic, 4500);
}
function playBalloonPop() {
  const context = getAudioContext();
  if (!context) return;
  playTone(340, context.currentTime, .16, 'triangle', .09, 55);
  playNoise(.12, 1500, .095);
}
function playCandlePuff() {
  playNoise(.28, 1500, .035);
  const context = getAudioContext();
  if (context) playTone(420, context.currentTime, .19, 'sine', .016, 180);
}
function setSoundEnabled(enabled) {
  soundEnabled = enabled;
  soundToggle.textContent = enabled ? '♫ Sound on' : '♫ Sound off';
  soundToggle.setAttribute('aria-pressed', String(enabled));
  soundToggle.setAttribute('aria-label', enabled ? 'Turn sound off' : 'Turn sound on');
  if (!enabled) {
    window.clearTimeout(musicTimer);
    activeSounds.forEach(source => { try { source.stop(); } catch {} });
  } else if (musicStarted) {
    playPartyMusic();
  }
}
soundToggle.addEventListener('click', () => setSoundEnabled(!soundEnabled));
if (parade && topper) topper.innerHTML = parade.innerHTML;
if (parade && chase) chase.innerHTML = parade.innerHTML;
let panTimer;
let panLaunchTimer;
document.querySelector(".grizzy-target").addEventListener("click", () => {
  const panAudio = getAudioContext();
  if (panAudio) { playNoise(.24, 950, .025); playTone(720, panAudio.currentTime + .62, .18, "triangle", .025, 250); }
  playground.classList.remove("throwing", "pan-launched");
  void playground.offsetWidth;
  playground.classList.add("throwing");
  window.clearTimeout(panLaunchTimer);
  panLaunchTimer = window.setTimeout(() => playground.classList.add("pan-launched"), 340);
  document.querySelector(".chase-status").textContent = "The lemmings dodged the pan!";
  window.clearTimeout(panTimer);
  panTimer = window.setTimeout(() => playground.classList.remove("throwing", "pan-launched"), 1450);
});

function showScene(index) {
  if (index < 0 || index >= scenes.length || index === current) return;
  const chaseIsVisible = index >= 1 && index <= 3;
  experience.classList.toggle("chase-scenes", chaseIsVisible);
  experience.classList.toggle("celebrate-chase", index === 2);
  if (playground) playground.setAttribute("aria-hidden", String(!chaseIsVisible));
  if (index === 2) makeConfetti(true);
  if (index === 2 && chase) { chase.style.animation = "none"; void chase.offsetWidth; chase.style.animation = ""; }
  const previous = scenes[current];
  const next = scenes[index];
  previous.classList.add('leaving-up');
  previous.classList.remove('active');
  previous.setAttribute('aria-hidden', 'true');
  next.classList.add('active');
  next.setAttribute('aria-hidden', 'false');
  current = index;
  progress.style.width = `${((index + 1) / scenes.length) * 100}%`;
  stepLabel.textContent = labels[index];
  window.setTimeout(() => previous.classList.remove('leaving-up'), 900);
}

document.querySelector('.highfive-button').addEventListener('click', () => {
  playStartTune();
  playClap();
  musicStarted = true;
  window.clearTimeout(musicTimer);
  musicTimer = window.setTimeout(playPartyMusic, 1850);
  const hand = document.querySelector('.hand-art');
  hand.animate([{ transform: 'rotate(-9deg) scale(1)' }, { transform: 'rotate(8deg) scale(1.2)' }, { transform: 'rotate(-9deg) scale(1)' }], { duration: 450, easing: 'ease-out' });
  window.setTimeout(() => showScene(1), 430);
});

const wishes = ['You’re one in a million!', 'Let the giggles begin!', 'Cake, games & lots of fun!', 'The best day ever awaits!', 'See you at the party!'];
let popped = 0;
const balloonField = document.querySelector('.balloon-field');
const movingBalloons = [];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.balloon').forEach((balloon, index) => {
  balloon.style.position = 'absolute';
  const balloonWidth = balloon.offsetWidth;
  const laneCenter = balloonField.clientWidth * (index + 0.5) / 5;
  const minX = Math.max(0, laneCenter - balloonWidth / 2 - 5);
  const maxX = Math.max(minX, Math.min(balloonField.clientWidth - balloonWidth, laneCenter - balloonWidth / 2 + 5));
  const startX = (minX + maxX) / 2;
  const totalHeight = balloon.offsetHeight + 65;
  const maxY = Math.max(0, balloonField.clientHeight - totalHeight);
  const laneMinY = index % 2 ? Math.max(0, maxY - 22) : 0;
  const laneMaxY = index % 2 ? maxY : Math.min(maxY, 22);
  const startY = (laneMinY + laneMaxY) / 2;
  balloon.style.left = `${startX}px`;
  balloon.style.top = `${startY}px`;
  movingBalloons.push({
    element: balloon,
    x: startX,
    y: startY,
    minX,
    maxX,
    minY: laneMinY,
    maxY: laneMaxY,
    vx: (index % 2 ? -1 : 1) * (24 + Math.random() * 14),
    vy: (index % 2 ? 1 : -1) * (30 + Math.random() * 18),
  });
  balloon.addEventListener('click', () => {
    if (balloon.classList.contains('popped')) return;
    playBalloonPop();
    balloon.classList.add('popped');
    balloon.setAttribute('aria-pressed', 'true');
    document.querySelector('.balloon-message').textContent = wishes[index];
    popped++;
    if (popped === 5) window.setTimeout(() => showScene(2), 850);
  });
});

let lastMove = 0;
function moveBalloons(time) {
  if (current === 1) {
    const motionFactor = reduceMotion ? 0.55 : 1;
    const elapsed = (lastMove ? Math.min((time - lastMove) / 1000, 0.04) : 0) * motionFactor;
    const bounds = balloonField.getBoundingClientRect();
    movingBalloons.forEach(item => {
      if (item.element.classList.contains('popped')) return;
      const width = item.element.offsetWidth;
      const height = item.element.offsetHeight + 65;
      item.x += item.vx * elapsed;
      item.y += item.vy * elapsed;
      if (item.x < item.minX || item.x > item.maxX) item.vx *= -1;
      if (item.y < item.minY || item.y > item.maxY) item.vy *= -1;
      item.x = Math.max(item.minX, Math.min(item.x, item.maxX));
      item.y = Math.max(item.minY, Math.min(item.y, item.maxY));
      item.element.style.left = `${item.x}px`;
      item.element.style.top = `${item.y}px`;
    });
  }
  lastMove = time;
  requestAnimationFrame(moveBalloons);
}
requestAnimationFrame(moveBalloons);

function makeConfetti(force = false) {
  const layer = document.querySelector('.confetti-layer');
  if (layer.childElementCount && !force) return;
  layer.replaceChildren();
  const colors = ['#ee6e63', '#f3be55', '#75c9df', '#86c9ab', '#b79cde', '#f4b5b1'];
  for (let i = 0; i < 220; i++) {
    const piece = document.createElement('i');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.setProperty('--duration', `${2.8 + Math.random() * 3.2}s`);
    piece.style.setProperty('--delay', `${Math.random() * 1.8}s`);
    piece.style.setProperty('--drift', `${Math.random() * 480 - 240}px`);
    piece.style.setProperty('--rotation', `${Math.random() * 90}deg`);
    layer.appendChild(piece);
  }
}
makeConfetti();
document.querySelector('.next-button').addEventListener('click', () => showScene(3));

let candlesOut = 0;
document.querySelectorAll('.candle').forEach((candle, index) => {
  candle.addEventListener('click', () => {
    if (candle.classList.contains('out')) return;
    playCandlePuff();
    candle.classList.add('out');
    candle.setAttribute('aria-pressed', 'true');
    candlesOut++;
    const message = document.querySelector('.candle-message');
    message.textContent = candlesOut === 5 ? 'Wish made! Let’s celebrate!' : `${5 - candlesOut} ${5 - candlesOut === 1 ? 'candle' : 'candles'} left to blow out…`;
    if (candlesOut === 5) document.querySelector('.invite-next').hidden = false;
  });
});
document.querySelector('.invite-next').addEventListener('click', () => showScene(4));
document.querySelector('.replay-button').addEventListener('click', () => {
  document.querySelectorAll('.balloon').forEach((balloon, index) => {
    balloon.classList.remove('popped');
    balloon.removeAttribute('aria-pressed');
    const item = movingBalloons[index];
    item.x = (item.minX + item.maxX) / 2;
    item.y = (item.minY + item.maxY) / 2;
    item.vx = (index % 2 ? -1 : 1) * (8 + Math.random() * 7);
    item.vy = (index % 2 ? 1 : -1) * (6 + Math.random() * 6);
    balloon.style.left = `${item.x}px`;
    balloon.style.top = `${item.y}px`;
  });
  document.querySelectorAll('.candle').forEach(candle => { candle.classList.remove('out'); candle.removeAttribute('aria-pressed'); });
  document.querySelector('.balloon-message').textContent = 'A whole lot of fun is floating your way!';
  document.querySelector('.candle-message').textContent = 'Five candles, five wishes!';
  document.querySelector('.invite-next').hidden = true;
  popped = 0;
  candlesOut = 0;
  showScene(0);
});



















