// main.js — one job: boot the game and run its fixed-step loop.
// No logic here beyond wiring: state, input, rendering, sound and shots.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const state = createState();
let paused = false;
let showLog = false;
let lastT = 0;
let playMs = 0; // accumulated play milliseconds (the play clock)

function playClockMs() {
  return playMs;
}

const hooks = {
  onFirstInteraction() {
    unlockAudio();
  },
  onSound(name) {
    // The win chord plays once, when the clock is wound.
    if (name === 'use' && state.flags.clockWound && state.screen === 'won') {
      playSound('bell');
      playSound('win');
      return;
    }
    playSound(name);
  },
  onPause() {
    paused = !paused;
    if (!paused) lastT = performance.now();
  },
  onRestart() {
    const fresh = createState();
    Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
    clearPending();
    paused = false;
    playMs = 0;
  },
  onToggleLog() {
    showLog = !showLog;
  },
};

attachInput(canvas, state, hooks);

function step(dt) {
  // Pip walks toward targetX at a fixed speed.
  const pip = state.pip;
  if (pip.walking) {
    const dx = pip.targetX - pip.x;
    const move = WALK_SPEED * (dt / 1000);
    if (Math.abs(dx) <= move) {
      pip.x = pip.targetX;
      pip.walking = false;
    } else {
      pip.x += Math.sign(dx) * move;
      pip.facing = dx > 0 ? 1 : -1;
    }
  }
  updatePending(state, hooks);
  if (state.screen === 'won' && !state.wonAt) {
    state.wonAt = playMs;
  }
}

function frame(t) {
  requestAnimationFrame(frame);
  if (!lastT) lastT = t;
  let dt = t - lastT;
  lastT = t;
  if (dt > 100) dt = 100; // tab-switch guard: never jump the sim
  if (!paused) {
    if (state.screen === 'play' || state.screen === 'won') playMs += dt;
    step(dt);
  }
  paint(ctx, state, getHover(), t);
  if (showLog && state.screen === 'play') paintLog(ctx, state);
}

function paintLog(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,8,0.92)';
  roundRect(ctx, 340, 120, 600, 300, 10);
  ctx.fill();
  ctx.fillStyle = '#f2d06b';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Pip’s Notebook  (L to close)', 370, 155);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#f6e8c8';
  const lines = state.log.length ? state.log.slice(-9) : ['Nothing yet. Explore!'];
  lines.forEach((ln, i) => ctx.fillText('• ' + ln, 370, 185 + i * 24));
}

// Shot mode (?shot=workshop|square|chamber|end): fixed scene, no title.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
}

// Expose a tiny hook for the screenshot driver and for playtests.
window.__pipGame = { state, applyShot, createState };

requestAnimationFrame(frame);
