// What each health answer changes. Sources for every rule are in SOURCES.md.
//
//   remove   moves with any of these tags (or ids) are never given
//   prefer   these moves are picked first when they are allowed
//   easier   starts this many levels easier
//   cap      highest level allowed
//   walk     extra walking minutes on walk days
//   noWater  hide the glass count (people with heart or kidney problems often have a fluid limit)
//   note     a short line shown on each day (text in lang/*.js under note.<id>)
//   tips     food tips added to the daily rotation (text under tip.<id>)

export const CONDITIONS = ['knee', 'back', 'sugar', 'bp', 'thyroid', 'bones', 'falls', 'weight', 'heart'];

export const RULES = {
  knee:    { remove: ['deepKnee', 'kneel', 'kneeLoad'], prefer: ['kneeext', 'legraise', 'sitstand', 'bridge'], note: 'knee' },
  back:    { remove: ['superman', 'hinge'], prefer: ['birddog', 'bridge', 'deadbug', 'catcow'], note: 'back' },
  bones:   { remove: ['spineFlex', 'hinge'], prefer: ['heelraise', 'sitstand', 'superman', 'chest', 'legstand'], note: 'bones', tips: ['calcium', 'sun'] },
  falls:   { remove: ['oneLeg'], prefer: ['legstand', 'heeltoe', 'sitstand', 'sidestep'], note: 'falls' },
  bp:      { note: 'bp', tips: ['pickle', 'taste'] },
  sugar:   { note: 'sugar', tips: ['fruitwhole', 'smallrice'] },
  thyroid: { easier: 1, slow: true, note: 'thyroid' },
  weight:  { walk: 10, tips: ['slow', 'plate'] },
  heart:   { remove: ['weights'], easier: 1, cap: 0, noWater: true, note: 'heart' },
};

// Tips everyone gets, one a day.
export const TIPS = ['halfplate', 'curd', 'fruit', 'oil', 'tea', 'salt', 'early'];
