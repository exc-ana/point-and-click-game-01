// input.js — one job: mouse and keyboard.
// Click a hotspot and Pip walks there, then the action fires at once.
// Hover shows what answers back; click an inventory item to use it.

let hover = null; // { kind, def, x, y } under the mouse, or null
let pendingAction = null; // hotspot id waiting for Pip to arrive

function canvasPos(evt, canvas) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - r.left) * (CANVAS_W / r.width),
    y: (evt.clientY - r.top) * (CANVAS_H / r.height),
  };
}

function inventorySlotAt(x, y) {
  const slots = ['oil', 'gear', 'fish', 'key'];
  for (let i = 0; i < slots.length; i++) {
    const sx = 880 + i * 92;
    const sy = BAR_Y + 36;
    if (x >= sx && x <= sx + 80 && y >= sy && y <= sy + 68) return slots[i];
  }
  return null;
}

function attachInput(canvas, state, hooks) {
  canvas.addEventListener('mousemove', (evt) => {
    const p = canvasPos(evt, canvas);
    if (state.screen !== 'play') {
      hover = null;
      return;
    }
    if (p.y >= BAR_Y) {
      hover = null;
      canvas.style.cursor = inventorySlotAt(p.x, p.y) && hasItem(state, inventorySlotAt(p.x, p.y)) ? 'pointer' : 'default';
      return;
    }
    const hit = hotspotAt(state, p.x, p.y);
    hover = hit ? { kind: hit.kind, def: hit.def, x: p.x, y: p.y } : null;
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    hover = null;
  });

  canvas.addEventListener('click', (evt) => {
    const p = canvasPos(evt, canvas);
    hooks.onFirstInteraction();
    if (state.screen === 'title') {
      state.screen = 'play';
      state.startedAt = performance.now();
      say(state, OPENING_LINES[0].speaker, OPENING_LINES[0].text);
      hooks.onSound('start');
      return;
    }
    if (state.screen === 'won') {
      hooks.onRestart();
      return;
    }
    // Dialogue open: click dismisses it (anywhere).
    if (state.dialogue) {
      clearDialogue(state);
      hooks.onSound('blip');
      return;
    }
    // Inventory strip: select / deselect an item.
    if (p.y >= BAR_Y) {
      const slot = inventorySlotAt(p.x, p.y);
      if (slot && hasItem(state, slot)) {
        state.selected = state.selected === slot ? null : slot;
        hooks.onSound('select');
      } else {
        state.selected = null;
      }
      return;
    }
    const hit = hotspotAt(state, p.x, p.y);
    if (hit) {
      const hx = hit.def.x + hit.def.w / 2;
      pendingAction = { id: hit.def.id, kind: hit.kind, to: hit.def.to };
      if (Math.abs(state.pip.x - hx) < 90) {
        runPending(state, hooks);
      } else {
        walkTo(state, hx);
      }
      return;
    }
    // Empty floor: walk there.
    state.selected = null;
    walkTo(state, p.x);
  });

  window.addEventListener('keydown', (evt) => {
    if (evt.key === 'Escape' && state.dialogue) clearDialogue(state);
    if (evt.key === 'p' || evt.key === 'P') hooks.onPause();
    if (evt.key === 'r' || evt.key === 'R') hooks.onRestart();
    if (evt.key === 'l' || evt.key === 'L') hooks.onToggleLog();
    if (evt.key >= '1' && evt.key <= '4') {
      const slots = ['oil', 'gear', 'fish', 'key'];
      const id = slots[Number(evt.key) - 1];
      if (hasItem(state, id)) state.selected = state.selected === id ? null : id;
    }
  });
}

// Called every frame: when Pip arrives, run the waiting action.
function updatePending(state, hooks) {
  if (!pendingAction) return;
  if (state.pip.walking) return;
  runPending(state, hooks);
}

function runPending(state, hooks) {
  const a = pendingAction;
  pendingAction = null;
  if (!a) return;
  if (a.kind === 'exit') {
    goToRoom(state, a.to);
    hooks.onSound('door');
    return;
  }
  applyHotspot(state, a.id);
  hooks.onSound('use');
}

function getHover() {
  return hover;
}

function clearPending() {
  pendingAction = null;
}
