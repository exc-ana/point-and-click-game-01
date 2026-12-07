// state.js — one job: the game state and what every click does.
// Pure logic: no drawing, no sound. Every action returns a dialogue line
// (or null) so the UI can show what just happened.


function createState() {
  return {
    screen: 'title', // title | play | won
    room: 'workshop',
    pip: { x: 640, y: FLOOR_Y, targetX: 640, walking: false, facing: 1 },
    inventory: [],
    selected: null, // item id selected for use, or null
    flags: {
      toolboxOpened: false,
      doorOiled: false,
      gearInstalled: false,
      winchPulled: false,
      catFed: false,
      keyTaken: false,
      clockWound: false,
      fountainClicks: 0,
      coinTaken: false,
      starsClicked: 0,
      mouseSeen: false,
      portraitSeen: false,
      bramMet: false,
      miloMet: false,
      bellRung: false,
    },
    secrets: {}, // secret id -> true
    dialogue: null, // { speaker, text }
    log: [], // discovery log lines
    startedAt: 0, // ms of play time when the game started (set by main.js)
    moves: 0,
    wonAt: 0,
  };
}

function hasItem(state, id) {
  return state.inventory.includes(id);
}

function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

function takeItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
}

function addSecret(state, id, label) {
  if (!state.secrets[id]) {
    state.secrets[id] = true;
    state.log.push('Secret found: ' + label + '!');
  }
}

function secretCount(state) {
  return Object.keys(state.secrets).length;
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

function clearDialogue(state) {
  state.dialogue = null;
}

function goToRoom(state, room) {
  state.room = room;
  state.selected = null;
  clearDialogue(state);
  state.pip.x = 200;
  state.pip.targetX = 200;
  state.pip.walking = false;
  state.moves += 1;
}

function walkTo(state, x) {
  state.pip.targetX = Math.max(60, Math.min(1220, x));
  state.pip.walking = true;
  state.pip.facing = state.pip.targetX >= state.pip.x ? 1 : -1;
}

// --- Hotspot actions -------------------------------------------------------
// Returns { walked: bool } — whether Pip must walk there first.
// The actual effect runs in applyHotspot once Pip arrives (or at once
// when already close). input.js calls applyHotspot after the walk.

function hotspotAt(state, x, y) {
  const room = ROOMS[state.room];
  for (const h of room.hotspots) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return { kind: 'hotspot', def: h };
  }
  for (const e of room.exits) {
    if (x >= e.x && x <= e.x + e.w && y >= e.y && y <= e.y + e.h) return { kind: 'exit', def: e };
  }
  return null;
}

function applyHotspot(state, id) {
  const f = state.flags;
  switch (id) {
    // --- Workshop ---
    case 'toolbox': {
      if (!f.toolboxOpened) {
        f.toolboxOpened = true;
        giveItem(state, 'oil');
        say(state, 'Pip', 'The oil can! And — yes — a spare brass gear. Both might save the night.');
        state.log.push('Found the Oil Can and the Brass Gear.');
        giveItem(state, 'gear');
      } else {
        say(state, 'Pip', 'Only dust and spare screws now. I took the good stuff already.');
      }
      return;
    }
    case 'wallclock':
      say(state, 'Pip', '11:58. Two minutes to midnight, and the tower bell is silent. No pressure.');
      return;
    case 'portrait':
      if (!f.portraitSeen) {
        f.portraitSeen = true;
        addSecret(state, 'portrait', 'Master Tock winks');
        say(state, 'Master Tock', '“A clockmaker never hurries. He simply starts sooner.” …Did he just wink?');
      } else {
        say(state, 'Master Tock', '“Oil the hinges, mind the gears, and feed the cat.” Wise as ever.');
      }
      return;
    case 'window':
      say(state, 'Pip', 'The tower stands dark against the dusk. The festival lights are waiting for the bell.');
      return;
    case 'mousehole': {
      if (!f.mouseSeen) {
        f.mouseSeen = true;
        addSecret(state, 'mouse', 'The workshop mouse');
        say(state, 'Mouse', 'Squeak! (Translation: “The cat has the shiny key. Everybody knows.”)');
      } else {
        say(state, 'Mouse', 'Squeak squeak! (Translation: “Fish. The cat wants fish. Hurry!”)');
      }
      return;
    }
    case 'workbench':
      say(state, 'Pip', 'Half a cuckoo clock and a forgotten sandwich. The sandwich is older than the clock.');
      return;

    // --- Square ---
    case 'towerdoor': {
      if (state.selected === 'oil' && !f.doorOiled) {
        takeItem(state, 'oil');
        f.doorOiled = true;
        state.log.push('Oiled the tower door open.');
        say(state, 'Pip', 'One good squirt of oil… and the old door swings open! The tower stairs are inside.');
      } else if (f.doorOiled) {
        goToRoom(state, 'stairs');
      } else if (state.selected) {
        say(state, 'Pip', 'That will not open this door. It needs oil — the hinges are rusted solid.');
      } else {
        say(state, 'Pip', 'Rusted shut. It has not opened in years. Oil would fix those hinges…');
      }
      return;
    }
    case 'fountain': {
      f.fountainClicks += 1;
      if (f.fountainClicks === 3 && !f.coinTaken) {
        f.coinTaken = true;
        addSecret(state, 'coin', 'The lucky fountain coin');
        say(state, 'Pip', 'A shiny coin at the bottom! “Lucky,” says the fountain. I will take luck where I can get it.');
      } else if (f.coinTaken) {
        say(state, 'Pip', 'Just dry stone and one very smug coin-shaped shadow now.');
      } else {
        say(state, 'Pip', 'Dry as a bone. Somewhere under the dust there are coins from a hundred wishes.');
      }
      return;
    }
    case 'stall': {
      if (!hasItem(state, 'fish') && !f.catFed) {
        giveItem(state, 'fish');
        state.log.push('Took a dried fish from the stall.');
        say(state, 'Pip', 'A dried fish! Old Nia left in a hurry — she would want the festival saved more than the fish.');
      } else if (f.catFed) {
        say(state, 'Pip', 'The stall is empty now. The fish did its job.');
      } else {
        say(state, 'Pip', 'I already have the fish. One is enough — Milo is a small cat.');
      }
      return;
    }
    case 'milo': {
      if (state.selected === 'fish' && !f.catFed) {
        takeItem(state, 'fish');
        f.catFed = true;
        state.log.push('Fed Milo the cat.');
        say(state, 'Milo', 'Mrrp! *chomp chomp* … Milo steps aside, purring. Something shiny lies where he sat!');
      } else if (f.catFed && !f.keyTaken) {
        f.keyTaken = true;
        giveItem(state, 'key');
        state.log.push('Took the Winding Key.');
        say(state, 'Pip', 'The Winding Key! Milo was sitting on it all along. Clever cat. Thank you, Milo!');
      } else if (f.keyTaken) {
        say(state, 'Milo', 'Mrrrp. Milo trots after Pip now, tail high. He knows a hero when he feeds one.');
      } else if (state.selected) {
        say(state, 'Milo', 'Milo sniffs the offering and turns away. Not fish. Definitely not fish.');
      } else {
        f.miloMet = true;
        say(state, 'Milo', 'Mrrp? Milo sits on something shiny and stares at Pip. He looks… hungry.');
      }
      return;
    }
    case 'bram': {
      if (!f.bramMet) {
        f.bramMet = true;
        say(state, 'Bram', '“Evening, Pip. The bell is silent and the festival waits. The tower door is rusted — oil it, if you can. And mind the cat: he guards something shiny.”');
      } else if (f.doorOiled && !f.clockWound) {
        say(state, 'Bram', '“You got the door open! Ha! Now up the stairs — the winch needs a gear, or so the old tales say. Go on, Pip!”');
      } else if (f.clockWound) {
        say(state, 'Bram', '“Listen to that bell! You did it, Pip. The festival is saved!”');
      } else {
        say(state, 'Bram', '“The tower door is rusted shut, lad. Oil, and plenty of it. Then mind the cat.”');
      }
      return;
    }
    case 'stars': {
      f.starsClicked += 1;
      if (f.starsClicked >= 3 && !state.secrets.stars) {
        addSecret(state, 'stars', 'The Stargazer secret');
        say(state, 'Pip', 'Three stars, three wishes: oil, gears, and a fed cat. The sky approves. (Secret found!)');
      } else if (state.secrets.stars) {
        say(state, 'Pip', 'The three stars twinkle back. They knew all along.');
      } else {
        say(state, 'Pip', 'Three bright stars in a row. One… two… — they feel like they are counting something.');
      }
      return;
    }

    // --- Stairs ---
    case 'winch': {
      if (state.selected === 'gear' && !f.gearInstalled) {
        takeItem(state, 'gear');
        f.gearInstalled = true;
        state.log.push('Fitted the brass gear into the winch.');
        say(state, 'Pip', 'The brass gear slots in perfectly! Now the lever should work.');
      } else if (f.gearInstalled) {
        say(state, 'Pip', 'The gear turns smoothly now. Pull the lever to lift the hatch.');
      } else if (state.selected) {
        say(state, 'Pip', 'That does not fit the winch. It is missing a gear — a brass one, toothed, like mine…');
      } else {
        say(state, 'Pip', 'The winch that lifts the hatch. A gear is missing from its side — a brass one.');
      }
      return;
    }
    case 'lever': {
      if (f.gearInstalled && !f.winchPulled) {
        f.winchPulled = true;
        state.log.push('Pulled the lever — the hatch is open.');
        say(state, 'Pip', 'CLUNK! The hatch above swings open! The clock chamber is up there!');
      } else if (f.winchPulled) {
        say(state, 'Pip', 'The lever stays down. The hatch is open — up we go!');
      } else {
        say(state, 'Pip', 'The lever spins uselessly. Without its gear, the winch cannot grip.');
      }
      return;
    }
    case 'gears':
      say(state, 'Pip', 'Old gears, still and silent. They have not turned in years — tonight they will.');
      return;
    case 'hatch': {
      if (f.winchPulled) goToRoom(state, 'chamber');
      else say(state, 'Pip', 'Shut tight. The winch below must lift it first.');
      return;
    }
    case 'cobweb':
      say(state, 'Spider', '“…eight legs, zero bells rung. You are the help, then? The winch needs a gear.”');
      return;

    // --- Chamber ---
    case 'greatclock':
      say(state, 'Pip', 'The Great Clock, stopped at 11:58. Below the face: a brass keyhole, exactly key-shaped.');
      return;
    case 'keyhole': {
      if (state.selected === 'key' && !f.clockWound) {
        takeItem(state, 'key');
        f.clockWound = true;
        state.screen = 'won'; // main.js stamps state.wonAt from the play clock
        state.log.push('Wound the Great Clock — the bell rings at midnight!');
        say(state, 'Pip', 'The key turns… the gears wake… and the Great Bell rings out over the town!');
      } else if (f.clockWound) {
        say(state, 'Pip', 'The keyhole is empty now — the clock is wound and ringing.');
      } else if (state.selected) {
        say(state, 'Pip', 'That is not the winding key. The keyhole wants the real one — brass, and humming.');
      } else {
        say(state, 'Pip', 'A brass keyhole beneath the clock face. It is exactly key-shaped. Where is that key?');
      }
      return;
    }
    case 'bell': {
      if (f.clockWound) {
        say(state, 'Bell', 'DONG! DONG! The Great Bell rings the festival in!');
      } else {
        say(state, 'Pip', 'I tap the bell. Thud. It is waiting for the clock to wake it.');
      }
      return;
    }
    case 'ropes':
      say(state, 'Pip', 'Bell ropes, tied off and dusty. They will sing once the clock is wound.');
      return;
    case 'moonwindow':
      say(state, 'Pip', 'Through the window: the whole town, lanterns lit, waiting for midnight.');
      return;
    default:
      say(state, 'Pip', 'Hmm. Nothing happens.');
  }
}

// What the hover label should say for a hotspot, given the selected item.
function hoverLabel(state, def) {
  if (state.selected) {
    const itemName = { oil: 'Oil Can', gear: 'Brass Gear', fish: 'Dried Fish', key: 'Winding Key' }[state.selected];
    return 'Use ' + itemName + ' on ' + def.label;
  }
  return def.label;
}
