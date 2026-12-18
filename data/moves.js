// Every move Roz can choose from.
// Names and "how to" lines live in lang/*.js under the same id.
//
//   v      YouTube id of a short clip that goes straight into the move (no talking, no intro)
//   area   legs | upper | core | balance | stretch
//   ages   [from, to] age groups that may get it: 0 = 30-39, 1 = 40-49, 2 = 50-59, 3 = 60-69, 4 = 70-85
//   reps / sec / steps   amount for a 30-39 year old at the normal level (smaller for older groups)
//   side   true if it is done on each side
//   tags   used by the health rules in data/rules.js:
//          floor     lying or kneeling on the floor
//          kneel     weight on the knees
//          deepKnee  knees bend a lot
//          kneeLoad  long hold with bent knees
//          spineFlex rounds the back forward
//          oneLeg    stands on one leg without holding anything
//          backArch  lifts the chest off the floor
//          weights   uses dumbbells (or water bottles / a bag of rice)
//          hinge     bends forward from the hips while holding weight
//   kg     weights only: 1 = one weight in each hand, 2 = one heavier weight held with both hands

export const MOVES = {
  // With weights: for 30-59 year olds (dumbbells, or full water bottles, or a bag of rice)
  gobletsq:   { v: 'CzGVR5sJ1hY', area: 'legs', ages: [0, 2], reps: 10, kg: 2, tags: ['deepKnee', 'weights'] },
  dbrdl:      { v: 'xAL7lHwj30E', area: 'legs', ages: [0, 2], reps: 10, kg: 1, tags: ['hinge', 'weights'] },
  dbrow:      { v: '6gvmcqr226U', area: 'upper', ages: [0, 2], reps: 10, kg: 1, tags: ['hinge', 'weights'] },
  dbpress:    { v: 'TsduLWuhlFM', area: 'upper', ages: [0, 2], reps: 10, kg: 1, tags: ['weights'] },
  curl:       { v: 'RIEMoYL_h1Y', area: 'upper', ages: [0, 2], reps: 10, kg: 1, tags: ['weights'] },

  // Legs
  sitstand:   { v: '9FwV5CKn9-Y', area: 'legs', ages: [0, 4], reps: 12 },
  squat:      { v: 'l83R5PblSMA', area: 'legs', ages: [0, 2], reps: 12, tags: ['deepKnee'] },
  lunge:      { v: 'Q2k3kYbtOcI', area: 'legs', ages: [0, 1], reps: 8, side: true, kg: 1, tags: ['deepKnee', 'oneLeg', 'weights'] },
  wallsit:    { v: '6Li55TURhVg', area: 'legs', ages: [0, 2], sec: 25, tags: ['kneeLoad'] },
  bridge:     { v: 'tqp5XQPpTxY', area: 'legs', ages: [0, 3], reps: 12, tags: ['floor'] },
  kneeext:    { v: 'EAymwps5x0s', area: 'legs', ages: [2, 4], reps: 12, side: true },
  legraise:   { v: 'd8BITjLpD1o', area: 'legs', ages: [1, 4], reps: 10, side: true }, // can be done on the bed
  heelraise:  { v: 'fQiMiUHWubw', area: 'legs', ages: [0, 4], reps: 15 },
  sideleg:    { v: 'K8U3uQEejyE', area: 'legs', ages: [1, 4], reps: 10, side: true },

  // Arms, chest and back
  kneepush:   { v: '8XQ-okb5NWE', area: 'upper', ages: [0, 1], reps: 10, tags: ['floor', 'kneel'] },
  tablepush:  { v: 'yAbg3_pJKvw', area: 'upper', ages: [0, 2], reps: 10 },
  wallpush:   { v: '-KVhapnEtuk', area: 'upper', ages: [1, 4], reps: 12 },
  bottlepress:{ v: 'xBOHevVmqso', area: 'upper', ages: [3, 4], reps: 12 },

  // Tummy and lower back
  birddog:    { v: 'ZdAHe9_HeEw', area: 'core', ages: [0, 3], reps: 6, side: true, tags: ['floor', 'kneel'] },
  deadbug:    { v: 'jbWmbhElf3Q', area: 'core', ages: [0, 2], reps: 6, side: true, tags: ['floor'] },
  plank:      { v: 'iDSHokfXqyA', area: 'core', ages: [0, 2], sec: 20, tags: ['floor', 'kneel'] },
  superman:   { v: 'W8vlZfmxOpM', area: 'core', ages: [0, 2], reps: 8, tags: ['floor', 'backArch'] },
  seatmarch:  { v: 'm1dU70p2fVQ', area: 'core', ages: [2, 4], reps: 10, side: true },

  // Balance (always next to a chair or wall)
  legstand:   { v: 'g8qEOzv9krg', area: 'balance', ages: [1, 4], sec: 20, side: true },
  heeltoe:    { v: '7h9KEgKxpLg', area: 'balance', ages: [2, 4], steps: 10 },
  sidestep:   { v: 'gkivWw-CNrA', area: 'balance', ages: [2, 4], steps: 10, side: true },
  march:      { v: 'pGo78U1_9k4', area: 'balance', ages: [2, 4], sec: 40 },

  // Stretches
  calfstretch:{ v: 'QOxcg5U7ouA', area: 'stretch', ages: [0, 4], sec: 30, side: true },
  hamstretch: { v: '9la2EdGZ-bc', area: 'stretch', ages: [0, 4], sec: 30, side: true },
  chest:      { v: 'izhWC2qwZk0', area: 'stretch', ages: [0, 4], sec: 30 },
  neck:       { v: 'TJp7Y7zdVgQ', area: 'stretch', ages: [0, 4], sec: 20, side: true },
  armcircle:  { v: 'uFnTeCm8Rio', area: 'stretch', ages: [0, 4], sec: 30 },
  thigh:      { v: 'w-qmLTOhuMg', area: 'stretch', ages: [0, 2], sec: 30, side: true, tags: ['oneLeg'] },
  catcow:     { v: 'lmKhCTz0y8w', area: 'stretch', ages: [0, 2], reps: 8, tags: ['floor', 'kneel', 'spineFlex'] },
};
