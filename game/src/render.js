// render.js — one job: paint everything on the canvas.
// Painted scenes with a clear focal point, a character who reads by
// silhouette, hotspots that glow so they look usable, a dialogue line,
// and an inventory strip. No images, no external assets: every pixel is
// drawn here from shapes and gradients.

const STARS = makeStars(WORLD_SEED, 90, CANVAS_W, 260);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function skyGradient(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
}

function drawStars(ctx, t, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  for (const s of STARS) {
    const tw = 0.55 + 0.45 * Math.sin(t / 900 + s.tw);
    ctx.globalAlpha = alpha * tw;
    ctx.fillStyle = '#fff8d0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.2832);
    ctx.fill();
  }
  ctx.restore();
}

function drawMoon(ctx, x, y, r) {
  ctx.fillStyle = '#f7ecc8';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#e2d3a4';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, 6.2832);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.14, 0, 6.2832);
  ctx.fill();
}

function drawFloor(ctx, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, y, CANVAS_W, SCENE_H - y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(0, y + 8 + i * 9, CANVAS_W, 2);
  }
}

// --- Pip, the apprentice ---------------------------------------------------
function drawPip(ctx, pip, t) {
  const bob = pip.walking ? Math.abs(Math.sin(t / 90)) * 4 : Math.sin(t / 700) * 1.5;
  const x = pip.x;
  const y = FLOOR_Y - bob;
  const dir = pip.facing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, 6.2832);
  ctx.fill();
  // legs
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const step = pip.walking ? Math.sin(t / 90) * 10 : 0;
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.lineTo(-6 + step, 0);
  ctx.moveTo(6, -26);
  ctx.lineTo(6 - step, 0);
  ctx.stroke();
  // coat (teal, reads by silhouette)
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(-16, -26);
  ctx.quadraticCurveTo(-20, -58, -8, -60);
  ctx.lineTo(8, -60);
  ctx.quadraticCurveTo(20, -58, 16, -26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2d06b';
  ctx.fillRect(-16, -34, 32, 4); // belt
  // arms
  ctx.strokeStyle = '#2e7f7a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-12, -52);
  ctx.lineTo(-20, -34 + (pip.walking ? Math.sin(t / 90) * 6 : 0));
  ctx.moveTo(12, -52);
  ctx.lineTo(20, -34 - (pip.walking ? Math.sin(t / 90) * 6 : 0));
  ctx.stroke();
  // head + cap
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -72, 14, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath();
  ctx.arc(0, -74, 14.5, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-15, -78, 30, 6); // cap brim
  // eye
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(6, -72, 2.2, 0, 6.2832);
  ctx.fill();
  ctx.restore();
}

function drawCat(ctx, x, y, t, fed) {
  const purr = fed ? Math.sin(t / 120) * 2 : 0;
  ctx.save();
  ctx.translate(x, y + purr);
  ctx.fillStyle = '#e07840';
  // tail
  ctx.strokeStyle = '#e07840';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, -8);
  ctx.quadraticCurveTo(-44, -26, -34, -40 + Math.sin(t / 500) * 4);
  ctx.stroke();
  // body
  ctx.fillStyle = '#e07840';
  ctx.beginPath();
  ctx.ellipse(0, -16, 30, 16, 0, 0, 6.2832);
  ctx.fill();
  // head
  ctx.beginPath();
  ctx.arc(24, -30, 14, 0, 6.2832);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(14, -40);
  ctx.lineTo(18, -52);
  ctx.lineTo(24, -42);
  ctx.moveTo(26, -42);
  ctx.lineTo(32, -52);
  ctx.lineTo(34, -40);
  ctx.fill();
  // stripes
  ctx.strokeStyle = '#b85a28';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -30);
  ctx.lineTo(-14, -6);
  ctx.moveTo(0, -32);
  ctx.lineTo(0, -4);
  ctx.stroke();
  // eye
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(28, -32, 2, 0, 6.2832);
  ctx.fill();
  ctx.restore();
}

function drawBram(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, 6.2832);
  ctx.fill();
  // long coat
  ctx.fillStyle = '#4a3a6b';
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-14, -78);
  ctx.lineTo(14, -78);
  ctx.lineTo(18, 0);
  ctx.closePath();
  ctx.fill();
  // head + beard + hat
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, -90, 13, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(-10, -84);
  ctx.quadraticCurveTo(0, -66, 10, -84);
  ctx.quadraticCurveTo(0, -78, -10, -84);
  ctx.fill();
  ctx.fillStyle = '#2c2140';
  ctx.fillRect(-16, -104, 32, 8);
  ctx.fillRect(-10, -118, 20, 14);
  // lantern glow
  const glow = ctx.createRadialGradient(26, -40, 4, 26, -40, 46);
  glow.addColorStop(0, 'rgba(255,210,110,0.85)');
  glow.addColorStop(1, 'rgba(255,210,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(26, -40, 46, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#f2d06b';
  ctx.fillRect(20, -52, 12, 22);
  ctx.restore();
}

// --- Item icons (inventory + world) ----------------------------------------
function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'oil') {
    ctx.fillStyle = '#c98a2e';
    roundRect(ctx, -s * 0.32, -s * 0.2, s * 0.64, s * 0.55, s * 0.08);
    ctx.fill();
    ctx.fillStyle = '#8a5f1d';
    ctx.fillRect(-s * 0.1, -s * 0.48, s * 0.2, s * 0.3);
    ctx.strokeStyle = '#8a5f1d';
    ctx.lineWidth = s * 0.07;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.1);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.3, s * 0.45, -s * 0.5);
    ctx.stroke();
  } else if (id === 'gear') {
    ctx.fillStyle = '#d8b25a';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832;
      ctx.lineTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5);
      const a2 = ((i + 0.5) / 8) * 6.2832;
      ctx.lineTo(Math.cos(a2) * s * 0.34, Math.sin(a2) * s * 0.34);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.14, 0, 6.2832);
    ctx.fill();
  } else if (id === 'fish') {
    ctx.fillStyle = '#e07840';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.42, s * 0.18, 0, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.38, 0);
    ctx.lineTo(s * 0.58, -s * 0.2);
    ctx.lineTo(s * 0.58, s * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(-s * 0.28, -s * 0.04, s * 0.045, 0, 6.2832);
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#f2d06b';
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.arc(-s * 0.22, 0, s * 0.2, 0, 6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.02, 0);
    ctx.lineTo(s * 0.5, 0);
    ctx.moveTo(s * 0.32, 0);
    ctx.lineTo(s * 0.32, s * 0.18);
    ctx.moveTo(s * 0.46, 0);
    ctx.lineTo(s * 0.46, s * 0.18);
    ctx.stroke();
  }
  ctx.restore();
}

// --- Room painters ----------------------------------------------------------
function paintWorkshop(ctx, state, t) {
  skyGradient(ctx, '#2b2350', '#6b4a7d', '#d98a5f');
  // window with moon + rooftops
  ctx.fillStyle = '#1c1740';
  roundRect(ctx, 1000, 110, 180, 190, 8);
  ctx.fill();
  drawMoon(ctx, 1090, 170, 34);
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.moveTo(1000, 300);
  ctx.lineTo(1040, 250);
  ctx.lineTo(1080, 300);
  ctx.lineTo(1120, 260);
  ctx.lineTo(1180, 300);
  ctx.closePath();
  ctx.fill();
  // wooden walls + floor
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(0, 300, CANVAS_W, 228);
  ctx.fillStyle = '#5a3d24';
  for (let x = 0; x < CANVAS_W; x += 90) ctx.fillRect(x, 300, 4, 228);
  drawFloor(ctx, FLOOR_Y, '#8a5f36');
  // wall clock (stopped at 11:58)
  ctx.fillStyle = '#f6e8c8';
  ctx.beginPath();
  ctx.arc(635, 215, 72, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(635, 215);
  ctx.lineTo(625, 166); // minute hand: 58 minutes, just before 12
  ctx.moveTo(635, 215);
  ctx.lineTo(634, 179); // hour hand: just before 12
  ctx.stroke();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(635, 215, 5, 0, 6.2832);
  ctx.fill();
  // portrait of Master Tock
  ctx.fillStyle = '#c9a35a';
  ctx.fillRect(820, 120, 130, 170);
  ctx.fillStyle = '#3a2a63';
  ctx.fillRect(830, 130, 110, 150);
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(885, 190, 26, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(862, 200);
  ctx.quadraticCurveTo(885, 250, 908, 200);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(876, 188, 3, 0, 6.2832);
  ctx.arc(894, 188, 3, 0, 6.2832);
  ctx.fill();
  // workbench + toolbox
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(330, 470, 200, 18);
  ctx.fillRect(345, 488, 12, 40);
  ctx.fillRect(505, 488, 12, 40);
  ctx.fillStyle = '#c98a2e';
  ctx.fillRect(360, 430, 70, 40);
  ctx.fillStyle = '#8a5f1d';
  ctx.fillRect(360, 448, 70, 6);
  ctx.fillStyle = '#9c6f42';
  roundRect(ctx, 120, 400, 170, 110, 10);
  ctx.fill();
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(120, 448, 170, 8);
  if (!state.flags.toolboxOpened) {
    drawItemIcon(ctx, 'oil', 165, 445, 46);
    drawItemIcon(ctx, 'gear', 245, 445, 46);
  }
  // mouse hole
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.ellipse(95, 510, 32, 16, 0, 0, 6.2832);
  ctx.fill();
  if (state.flags.mouseSeen) {
    ctx.fillStyle = '#9a8a7a';
    ctx.beginPath();
    ctx.arc(95, 500, 12, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(86, 490, 5, 0, 6.2832);
    ctx.arc(104, 490, 5, 0, 6.2832);
    ctx.fill();
  }
  // door (exit to square)
  paintDoor(ctx, 1150, 300, 90, 228, '#4a3220', 'SQUARE');
}

function paintDoor(ctx, x, y, w, h, color, label) {
  ctx.fillStyle = color;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#f2d06b';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f2d06b';
  ctx.beginPath();
  ctx.arc(x + w - 18, y + h / 2, 5, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#f6e8c8';
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y - 10);
  ctx.textAlign = 'left';
}

function paintSquare(ctx, state, t) {
  skyGradient(ctx, '#2b2350', '#6b4a7d', '#d98a5f');
  drawStars(ctx, t, 0.9);
  drawMoon(ctx, 180, 90, 30);
  // rooftops
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.moveTo(0, 340);
  ctx.lineTo(120, 280);
  ctx.lineTo(260, 340);
  ctx.lineTo(380, 290);
  ctx.lineTo(520, 340);
  ctx.lineTo(760, 340);
  ctx.lineTo(880, 300);
  ctx.lineTo(1000, 340);
  ctx.lineTo(1180, 290);
  ctx.lineTo(1280, 340);
  ctx.lineTo(1280, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();
  drawFloor(ctx, FLOOR_Y, '#6b5a4a');
  // tower
  ctx.fillStyle = '#5f584d';
  ctx.fillRect(560, 140, 160, 390);
  ctx.fillStyle = '#4a443c';
  ctx.fillRect(545, 120, 190, 26);
  ctx.fillStyle = '#f2d06b';
  ctx.beginPath();
  ctx.arc(640, 200, 34, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(640, 200, 26, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#f6e8c8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 200);
  ctx.lineTo(633, 167); // minute hand: 58 minutes
  ctx.moveTo(640, 200);
  ctx.lineTo(639, 176); // hour hand: just before 12
  ctx.stroke();
  // tower door
  ctx.fillStyle = state.flags.doorOiled ? '#2c2140' : '#4a3220';
  roundRect(ctx, 590, 380, 100, 148, 8);
  ctx.fill();
  ctx.strokeStyle = state.flags.doorOiled ? '#2e7f7a' : '#8a6a4a';
  ctx.lineWidth = 4;
  ctx.stroke();
  if (state.flags.doorOiled) {
    ctx.fillStyle = '#f2d06b';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OPEN — UP THE STAIRS', 640, 370);
    ctx.textAlign = 'left';
  }
  // fountain
  ctx.fillStyle = '#8d8578';
  ctx.beginPath();
  ctx.ellipse(230, 470, 110, 46, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#5f584d';
  ctx.beginPath();
  ctx.ellipse(230, 462, 92, 34, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#7a9ab5';
  ctx.beginPath();
  ctx.ellipse(230, 460, 78, 26, 0, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#f2d06b';
  ctx.beginPath();
  ctx.arc(210, 458, 5, 0, 6.2832);
  ctx.arc(250, 464, 5, 0, 6.2832);
  ctx.fill();
  // market stall
  ctx.fillStyle = '#7a3a2a';
  ctx.fillRect(900, 360, 200, 14);
  ctx.fillStyle = '#d98a5f';
  ctx.beginPath();
  ctx.moveTo(890, 360);
  ctx.lineTo(910, 300);
  ctx.lineTo(1090, 300);
  ctx.lineTo(1110, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(910, 374, 180, 90);
  if (!hasItem(state, 'fish') && !state.flags.catFed) {
    drawItemIcon(ctx, 'fish', 1000, 420, 60);
  }
  // Milo the cat (sitting on the shiny key until fed)
  drawCat(ctx, 435, 510, t, state.flags.catFed);
  if (!state.flags.catFed) {
    ctx.fillStyle = '#f2d06b';
    ctx.beginPath();
    ctx.arc(452, 512, 4 + Math.sin(t / 300) * 1.5, 0, 6.2832);
    ctx.fill();
  }
  if (state.flags.catFed && !state.flags.keyTaken) {
    drawItemIcon(ctx, 'key', 470, 505, 44);
  }
  // Bram the watchman
  drawBram(ctx, 1125, FLOOR_Y, t);
  // door back to workshop
  paintDoor(ctx, 30, 300, 90, 228, '#4a3220', 'WORKSHOP');
}

function paintStairs(ctx, state, t) {
  // stone interior, torch-lit
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#241a2e');
  g.addColorStop(1, '#4a3a2a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let y = 40; y < SCENE_H; y += 70) ctx.fillRect(0, y, CANVAS_W, 3);
  for (let x = 60; x < CANVAS_W; x += 130) ctx.fillRect(x, 0, 3, SCENE_H);
  drawFloor(ctx, FLOOR_Y, '#5f584d');
  // torch glow
  const glow = ctx.createRadialGradient(1100, 180, 10, 1100, 180, 160);
  glow.addColorStop(0, 'rgba(255,180,80,0.5)');
  glow.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(940, 20, 320, 320);
  ctx.fillStyle = '#f2a03a';
  ctx.beginPath();
  ctx.ellipse(1100, 170 + Math.sin(t / 200) * 3, 12, 22, 0, 0, 6.2832);
  ctx.fill();
  // wall gears
  ctx.save();
  ctx.translate(230, 240);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 60, 0, 6.2832);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(95, 55, 42, 0, 6.2832);
  ctx.stroke();
  ctx.restore();
  // hatch at top
  ctx.fillStyle = state.flags.winchPulled ? '#2c2140' : '#6b4a2a';
  ctx.fillRect(560, 60, 160, 110);
  ctx.strokeStyle = '#f2d06b';
  ctx.lineWidth = 4;
  ctx.strokeRect(560, 60, 160, 110);
  if (state.flags.winchPulled) {
    ctx.fillStyle = '#f2d06b';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OPEN — THE CLOCK CHAMBER', 640, 50);
    ctx.textAlign = 'left';
  }
  // winch: big wheel + drum
  ctx.fillStyle = '#7a5230';
  ctx.beginPath();
  ctx.arc(640, 405, 78, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 6;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.2832 + (state.flags.winchPulled ? 0.6 : 0);
    ctx.beginPath();
    ctx.moveTo(640, 405);
    ctx.lineTo(640 + Math.cos(a) * 74, 405 + Math.sin(a) * 74);
    ctx.stroke();
  }
  if (state.flags.gearInstalled) {
    ctx.save();
    ctx.translate(640, 405);
    drawItemIcon(ctx, 'gear', 0, 0, 60);
    ctx.restore();
  } else {
    ctx.fillStyle = '#f6e8c8';
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MISSING GEAR', 640, 320);
    ctx.textAlign = 'left';
  }
  // lever
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(865, 510);
  ctx.lineTo(state.flags.winchPulled ? 845 : 885, 360);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(state.flags.winchPulled ? 845 : 885, 360, 12, 0, 6.2832);
  ctx.fill();
  // cobweb
  ctx.strokeStyle = 'rgba(240,240,240,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(1180, 90);
    ctx.lineTo(1180 - i * 18, 90 + i * 26);
    ctx.moveTo(1180, 90);
    ctx.lineTo(1180 - i * 26, 90 + i * 12);
    ctx.stroke();
  }
  paintDoor(ctx, 30, 300, 90, 228, '#4a3220', 'SQUARE');
}

function paintChamber(ctx, state, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#141233');
  g.addColorStop(0.6, '#3a2a63');
  g.addColorStop(1, '#6b4a7d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  drawStars(ctx, t, 0.7);
  drawFloor(ctx, FLOOR_Y, '#5f584d');
  // moon window
  ctx.fillStyle = '#1c1740';
  roundRect(ctx, 1120, 120, 120, 180, 8);
  ctx.fill();
  drawMoon(ctx, 1180, 180, 26);
  // great clock face
  ctx.fillStyle = '#f6e8c8';
  ctx.beginPath();
  ctx.arc(640, 280, 185, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 14;
  ctx.stroke();
  ctx.fillStyle = '#241a12';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('XII', 640, 140);
  ctx.fillText('VI', 640, 440);
  ctx.fillText('IX', 480, 292);
  ctx.fillText('III', 800, 292);
  ctx.textAlign = 'left';
  const wound = state.flags.clockWound;
  const minA = wound ? -Math.PI / 2 : -Math.PI / 2 + 0.07; // 11:58 -> 12:00
  const hrA = wound ? -Math.PI / 2 : -Math.PI / 2 + 0.35;
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(640, 280);
  ctx.lineTo(640 + Math.cos(minA) * 140, 280 + Math.sin(minA) * 140);
  ctx.stroke();
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(640, 280);
  ctx.lineTo(640 + Math.cos(hrA) * 95, 280 + Math.sin(hrA) * 95);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(640, 280, 12, 0, 6.2832);
  ctx.fill();
  // keyhole under the clock
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.arc(640, 500, 16, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(640, 496, 7, 0, 6.2832);
  ctx.fill();
  ctx.fillRect(637, 496, 6, 12);
  // the great bell
  const swing = wound ? Math.sin(t / 300) * 0.12 : 0;
  ctx.save();
  ctx.translate(1050, 90);
  ctx.rotate(swing);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.quadraticCurveTo(-78, 120, -58, 150);
  ctx.lineTo(58, 150);
  ctx.quadraticCurveTo(78, 120, 70, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a1a';
  ctx.fillRect(-78, 148, 156, 12);
  ctx.fillStyle = '#5a3d24';
  ctx.beginPath();
  ctx.arc(0, 168, 10, 0, 6.2832);
  ctx.fill();
  ctx.restore();
  if (wound) {
    ctx.strokeStyle = 'rgba(242,208,107,0.8)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(1050, 180, 130 + i * 22 + Math.sin(t / 200) * 6, 0, 6.2832);
      ctx.stroke();
    }
  }
  // bell ropes
  ctx.strokeStyle = '#8a6a4a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(160, 200);
  ctx.lineTo(160, 500);
  ctx.moveTo(220, 200);
  ctx.lineTo(220, 500);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(160, 505, 10, 0, 6.2832);
  ctx.arc(220, 505, 10, 0, 6.2832);
  ctx.fill();
  paintDoor(ctx, 30, 300, 90, 228, '#4a3220', 'STAIRS');
}

// --- Hotspot glow + hover ---------------------------------------------------
function paintHotspots(ctx, state, hover) {
  const room = ROOMS[state.room];
  const pulse = 0.55 + 0.45 * Math.sin(performance.now() / 400);
  for (const h of room.hotspots.concat(room.exits)) {
    const isHover = hover && hover.def === h;
    ctx.save();
    if (isHover) {
      ctx.strokeStyle = '#f2d06b';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      roundRect(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.globalAlpha = 0.35 + 0.25 * pulse;
      ctx.fillStyle = '#f2d06b';
      ctx.beginPath();
      ctx.arc(h.x + h.w / 2, h.y + 8, 5, 0, 6.2832);
      ctx.fill();
    }
    ctx.restore();
  }
  if (hover) {
    const label = hover.kind === 'exit'
      ? hover.def.label
      : hoverLabel(state, hover.def);
    ctx.font = 'bold 15px Verdana, sans-serif';
    const w = ctx.measureText(label).width + 20;
    const mx = Math.min(Math.max(hover.x + 14, 8), CANVAS_W - w - 8);
    const my = Math.min(hover.y - 34, SCENE_H - 40);
    ctx.fillStyle = 'rgba(20,14,8,0.88)';
    roundRect(ctx, mx, my, w, 28, 7);
    ctx.fill();
    ctx.fillStyle = '#f6e8c8';
    ctx.fillText(label, mx + 10, my + 19);
  }
}

// --- Bottom bar: dialogue + inventory ---------------------------------------
function paintBottomBar(ctx, state) {
  ctx.fillStyle = '#1d150e';
  ctx.fillRect(0, BAR_Y, CANVAS_W, BAR_H);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(0, BAR_Y, CANVAS_W, 3);
  // dialogue side
  const dlg = state.dialogue;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = '#f2d06b';
  if (dlg) {
    ctx.fillText(dlg.speaker + ':', 24, BAR_Y + 28);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = '#f6e8c8';
    const lines = wrapText(ctx, dlg.text, 780);
    lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 24, BAR_Y + 56 + i * 22));
    ctx.font = '13px Verdana, sans-serif';
    ctx.fillStyle = '#b8a888';
    ctx.textAlign = 'right';
    ctx.fillText('(click to continue)', 856, BAR_Y + 28);
    ctx.textAlign = 'left';
  } else {
    ctx.fillText(ROOMS[state.room].name, 24, BAR_Y + 28);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#d8c8a8';
    const lines = wrapText(ctx, objectiveFor(state), 780);
    lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 24, BAR_Y + 56 + i * 22));
  }
  // inventory strip
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.fillStyle = '#f2d06b';
  ctx.fillText('INVENTORY', 880, BAR_Y + 24);
  const slots = ['oil', 'gear', 'fish', 'key'];
  slots.forEach((id, i) => {
    const sx = 880 + i * 92;
    const sy = BAR_Y + 36;
    ctx.fillStyle = state.selected === id ? '#5a4a1a' : '#2c2114';
    roundRect(ctx, sx, sy, 80, 68, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === id ? '#f2d06b' : '#6b5a3a';
    ctx.lineWidth = state.selected === id ? 3 : 1.5;
    ctx.stroke();
    if (hasItem(state, id)) {
      drawItemIcon(ctx, id, sx + 40, sy + 30, 44);
      ctx.font = '11px Verdana, sans-serif';
      ctx.fillStyle = '#f6e8c8';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, sx + 40, sy + 60);
      ctx.textAlign = 'left';
    }
  });
  // secrets + clock HUD
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillStyle = '#b8a888';
  ctx.fillText('Secrets: ' + secretCount(state) + '/4', 880, BAR_Y + 112);
  ctx.fillText(state.flags.clockWound ? '12:00 — MIDNIGHT!' : '11:58 PM — 2 minutes to midnight', 24, BAR_Y + 112);
}

// --- Screens -----------------------------------------------------------------
function paintTitle(ctx, t) {
  skyGradient(ctx, '#141233', '#3a2a63', '#d98a5f');
  drawStars(ctx, t, 1);
  drawMoon(ctx, 1060, 130, 54);
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(140, 440);
  ctx.lineTo(300, 520);
  ctx.lineTo(460, 460);
  ctx.lineTo(640, 520);
  ctx.lineTo(820, 470);
  ctx.lineTo(1000, 520);
  ctx.lineTo(1180, 460);
  ctx.lineTo(1280, 520);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // tower silhouette (left, clear of the title)
  ctx.fillStyle = '#1c1740';
  ctx.fillRect(120, 240, 100, 280);
  ctx.beginPath();
  ctx.arc(170, 240, 52, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#f2d06b';
  ctx.beginPath();
  ctx.arc(170, 240, 38, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = '#1c1740';
  ctx.beginPath();
  ctx.arc(170, 240, 30, 0, 6.2832);
  ctx.fill();
  ctx.strokeStyle = '#f6e8c8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(170, 240);
  ctx.lineTo(170, 216);
  ctx.moveTo(170, 240);
  ctx.lineTo(186, 250);
  ctx.stroke();
  // title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2d06b';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Pip and the', 640, 150);
  ctx.fillText('Midnight Bell', 640, 220);
  ctx.fillStyle = '#f6e8c8';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('A tiny point-and-click adventure', 640, 268);
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, 'The Great Bell must ring by midnight or the Lantern Festival is cancelled. Oil the door, mind the gears, feed the cat — and find the winding key.', 760);
  lines.forEach((ln, i) => ctx.fillText(ln, 640, 560 + i * 26));
  ctx.fillStyle = '#f2d06b';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(0.5 + 0.5 * Math.sin(t / 400) > 0.5 ? '— Click to start —' : '— Click to start —', 640, 660);
  ctx.textAlign = 'left';
  drawPip(ctx, { x: 400, y: FLOOR_Y + 90, targetX: 400, walking: false, facing: 1 }, t);
  drawCat(ctx, 980, FLOOR_Y + 90, t, false);
}

function paintWon(ctx, state, t) {
  skyGradient(ctx, '#141233', '#3a2a63', '#6b4a7d');
  // fireworks sparkles (seeded positions, animated alpha)
  const rnd = mulberry32(WORLD_SEED + 5);
  for (let i = 0; i < 40; i++) {
    const fx = rnd() * CANVAS_W;
    const fy = rnd() * 320;
    const fr = 2 + rnd() * 3;
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t / 500 + i));
    ctx.fillStyle = ['#f2d06b', '#e07840', '#7fd0c0', '#f6e8c8'][i % 4];
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, 6.2832);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawMoon(ctx, 1060, 110, 44);
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(140, 450);
  ctx.lineTo(300, 520);
  ctx.lineTo(460, 470);
  ctx.lineTo(640, 520);
  ctx.lineTo(820, 480);
  ctx.lineTo(1000, 520);
  ctx.lineTo(1180, 470);
  ctx.lineTo(1280, 520);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // lantern dots along the rooftops
  for (let x = 40; x < CANVAS_W; x += 70) {
    ctx.fillStyle = '#f2a03a';
    ctx.beginPath();
    ctx.arc(x, 500 + Math.sin(x) * 6, 5, 0, 6.2832);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2d06b';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText('MIDNIGHT!', 640, 180);
  ctx.fillStyle = '#f6e8c8';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('The Great Bell rings out over the town.', 640, 230);
  ctx.fillText('Lanterns light. The festival is saved!', 640, 264);
  ctx.font = '18px Georgia, serif';
  const mins = state.wonAt ? (state.wonAt / 1000).toFixed(0) + 's' : '—';
  ctx.fillText('Solved in ' + mins + '  •  Secrets found: ' + secretCount(state) + '/4  •  Rooms visited, cat fed, bell rung', 640, 330);
  ctx.fillStyle = '#f2d06b';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click to play again —', 640, 420);
  ctx.textAlign = 'left';
  drawPip(ctx, { x: 520, y: FLOOR_Y + 90, targetX: 520, walking: false, facing: 1 }, t);
  drawCat(ctx, 760, FLOOR_Y + 90, t, true);
}

// --- Main paint ---------------------------------------------------------------
function paint(ctx, state, hover, t) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.screen === 'title') {
    paintTitle(ctx, t);
    return;
  }
  if (state.screen === 'won') {
    paintWon(ctx, state, t);
    return;
  }
  const painters = { workshop: paintWorkshop, square: paintSquare, stairs: paintStairs, chamber: paintChamber };
  painters[state.room](ctx, state, t);
  // Milo follows Pip after being fed (drawn near Pip, small)
  if (state.flags.catFed && state.room !== 'square') {
    drawCat(ctx, state.pip.x - 70 * state.pip.facing, FLOOR_Y, t, true);
  }
  drawPip(ctx, state.pip, t);
  paintHotspots(ctx, state, hover);
  paintBottomBar(ctx, state);
}
