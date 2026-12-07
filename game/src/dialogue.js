// dialogue.js — one job: the words. Opening lines, NPC memory lines and
// the objective hints, kept apart from the state machine so the writing
// stays easy to read and re-read.

const OPENING_LINES = [
  { speaker: 'Pip', text: '11:58 already! If the Great Bell does not ring by midnight, the Lantern Festival is cancelled!' },
  { speaker: 'Pip', text: 'My toolbox should have what I need. Then the tower — the door, the stairs, the clock itself.' },
];

const OBJECTIVES = {
  start: 'Find what you need in the workshop, then head for the tower.',
  oiled: 'The tower door is open! Climb the stairs.',
  geared: 'The winch has its gear. Pull the lever!',
  fed: 'Milo gave up the Winding Key! Up to the clock chamber!',
  wound: 'The bell rings! The festival is saved!',
};

function objectiveFor(state) {
  const f = state.flags;
  if (f.clockWound) return OBJECTIVES.wound;
  if (f.keyTaken) return OBJECTIVES.fed;
  if (f.gearInstalled) return OBJECTIVES.geared;
  if (f.doorOiled) return OBJECTIVES.oiled;
  return OBJECTIVES.start;
}
