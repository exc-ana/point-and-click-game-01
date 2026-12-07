// world.js — one job: the world itself. Every room, hotspot, exit and NPC,
// with the words the game says about them. No logic here, only data.
//
// Rooms connect: workshop <-> square <-> stairs <-> chamber.
// The puzzle chain: oil -> tower door, gear -> winch, fish -> Milo -> key,
// key -> great clock. Everything else is jokes, secrets and scenery.

const ROOMS = {
  workshop: {
    name: 'The Clockmaker’s Workshop',
    hint: 'The Great Bell must ring by midnight. Start by looking around.',
    hotspots: [
      {
        id: 'toolbox', x: 120, y: 400, w: 170, h: 110,
        label: 'Toolbox',
        look: 'Pip’s toolbox. Spanners, springs, and — ah — something useful.',
      },
      {
        id: 'wallclock', x: 560, y: 130, w: 150, h: 170,
        label: 'Wall Clock',
        look: 'The wall clock stopped at 11:58, same as everything else tonight.',
      },
      {
        id: 'portrait', x: 820, y: 120, w: 130, h: 170,
        label: 'Portrait of Master Tock',
        look: 'Master Tock, who taught Pip everything. He looks stern. Mostly.',
      },
      {
        id: 'window', x: 1000, y: 110, w: 180, h: 190,
        label: 'Window',
        look: 'Dusk over the rooftops. The tower stands dark against the sky.',
      },
      {
        id: 'mousehole', x: 60, y: 490, w: 70, h: 40,
        label: 'Mouse Hole',
        look: 'A tiny hole in the skirting board. Something squeaks inside.',
      },
      {
        id: 'workbench', x: 330, y: 380, w: 200, h: 130,
        label: 'Workbench',
        look: 'Half a cuckoo clock, three springs, and a sandwich Pip forgot.',
      },
    ],
    exits: [
      { id: 'door-square', x: 1150, y: 300, w: 90, h: 228, label: 'Door to the Square', to: 'square' },
    ],
  },

  square: {
    name: 'Town Square at Dusk',
    hint: 'The tower door is rusted shut. The market stall smells of fish.',
    hotspots: [
      {
        id: 'towerdoor', x: 560, y: 180, w: 160, h: 330,
        label: 'Tower Door',
        look: 'The tower door, rusted shut for years. It will not budge.',
      },
      {
        id: 'fountain', x: 120, y: 380, w: 220, h: 140,
        label: 'Fountain',
        look: 'The fountain is dry tonight. Coins glint at the bottom.',
      },
      {
        id: 'stall', x: 900, y: 360, w: 200, h: 150,
        label: 'Market Stall',
        look: 'Old Nia’s stall. She left in a hurry — the fish is still here.',
      },
      {
        id: 'milo', x: 380, y: 420, w: 110, h: 90,
        label: 'Milo the Cat',
        look: 'Milo, the square’s cat. He is sitting on something shiny.',
      },
      {
        id: 'bram', x: 1080, y: 330, w: 90, h: 190,
        label: 'Bram the Watchman',
        look: 'Bram the watchman, lantern in hand, watching the dark tower.',
      },
      {
        id: 'stars', x: 60, y: 40, w: 500, h: 130,
        label: 'Stars',
        look: 'Three bright stars in a row, low over the rooftops.',
      },
    ],
    exits: [
      { id: 'door-workshop', x: 30, y: 300, w: 90, h: 228, label: 'Door to the Workshop', to: 'workshop' },
    ],
  },

  stairs: {
    name: 'The Tower Stairs',
    hint: 'The winch is missing a gear. The hatch above is shut tight.',
    hotspots: [
      {
        id: 'winch', x: 480, y: 300, w: 320, h: 210,
        label: 'Winch',
        look: 'The winch that lifts the hatch. A gear is missing from its side.',
      },
      {
        id: 'lever', x: 830, y: 350, w: 70, h: 160,
        label: 'Lever',
        look: 'A long iron lever. It spins uselessly without the gear.',
      },
      {
        id: 'gears', x: 120, y: 140, w: 220, h: 200,
        label: 'Wall Gears',
        look: 'Old gears, still and silent. They have not turned in years.',
      },
      {
        id: 'hatch', x: 560, y: 60, w: 160, h: 110,
        label: 'Hatch',
        look: 'The hatch to the clock chamber. It is shut tight from above.',
      },
      {
        id: 'cobweb', x: 1020, y: 90, w: 160, h: 140,
        label: 'Cobweb',
        look: 'A cobweb with a very patient spider. She has seen things.',
      },
    ],
    exits: [
      { id: 'door-square', x: 30, y: 300, w: 90, h: 228, label: 'Stairs down to the Square', to: 'square' },
    ],
  },

  chamber: {
    name: 'The Clock Chamber',
    hint: 'The Great Clock waits. Its keyhole glints in the moonlight.',
    hotspots: [
      {
        id: 'greatclock', x: 430, y: 90, w: 420, h: 380,
        label: 'The Great Clock',
        look: 'The Great Clock, stopped at 11:58. Its hands have not moved all night.',
      },
      {
        id: 'keyhole', x: 610, y: 480, w: 60, h: 50,
        label: 'Keyhole',
        look: 'A brass keyhole beneath the clock face. It is exactly key-shaped.',
      },
      {
        id: 'bell', x: 940, y: 80, w: 220, h: 200,
        label: 'The Great Bell',
        look: 'The Great Bell, silent above the town. It has one job tonight.',
      },
      {
        id: 'ropes', x: 120, y: 200, w: 160, h: 300,
        label: 'Bell Ropes',
        look: 'Thick bell ropes, tied off and dusty. Pulling them now does nothing.',
      },
      {
        id: 'moonwindow', x: 1120, y: 120, w: 120, h: 180,
        label: 'Moon Window',
        look: 'Through the window: the whole town, waiting for midnight.',
      },
    ],
    exits: [
      { id: 'hatch-down', x: 30, y: 300, w: 90, h: 228, label: 'Hatch down to the Stairs', to: 'stairs' },
    ],
  },
};

// NPCs who remember what you did. Lines are picked by state in dialogue.js.
const NPCS = {
  milo: { name: 'Milo', room: 'square', x: 435, y: 470 },
  bram: { name: 'Bram', room: 'square', x: 1125, y: 470 },
};
