// What a story builds on. from: an earlier place on the yellow road, and the part to look at there.
// A child who has been there gets a short question about it before the story starts. need: true also
// sends children there first who have not been. Both are offers, nothing is locked.
// The words are under recall in the language files; right names the correct option.
const RECALL = {
  scissors: { from: 'barrow/lever', right: 'near' },
  clock: { from: 'scissors/push', right: 'sun' },
  bike: { from: 'clock/gears', right: 'slow' },
  ebike: { from: 'bike/gears', right: 'big', need: true },
  toy: { from: 'clock/spring', right: 'spring' },
  ecar: { from: 'toy/spring', right: 'spring', need: true },
  crane: { from: 'bike/gears', right: 'force', need: true },
  digger: { from: 'crane/pulley', right: 'rope' },
  power: { from: 'ecar/motor', right: 'turn' },
  grid: { from: 'power/wind', right: 'magnet', need: true },
  use: { from: 'power/wind', right: 'stop', need: true },
  sun: { from: 'power/water', right: 'sun' },
  engine: { from: 'power/steam', right: 'steam' },
  forever: { from: 'bike/friction', right: 'heat', need: true },
  car: { from: 'engine/diesel', right: 'inside', need: true },
};
