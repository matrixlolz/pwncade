import { commands } from '../../lib/commands.js';

/** Copies everything from `more` into `into`, including objects inside objects */
function merge(into, more) {
  for (const key of Object.keys(more)) {
    // Only what the object already has itself may be changed. __proto__ and constructor are not its own.
    if (!Object.hasOwn(into, key)) continue;
    if (more[key] && typeof more[key] === 'object') merge(into[key], more[key]);
    else into[key] = more[key];
  }
  return into;
}

export default function paintBooth({ flag }) {
  // Everything in the booth is a Thing. In most programs it would be a plain object, and the hole would reach
  // every object there is. Here it only reaches things.
  class Thing {}
  const thing = values => Object.assign(new Thing(), values);

  const badge = thing({ name: 'visitor' });
  const car = thing({ color: 'red', lights: thing({ front: 'white', back: 'red' }) });

  return commands({
    'paint <json>': {
      help: 'change your car, for example paint {"color": "blue", "lights": {"back": "green"}}',
      run: json => {
        let settings;
        try {
          settings = JSON.parse(json);
        } catch {
          return 'That is not JSON.';
        }
        if (!settings || typeof settings !== 'object') return 'Settings have to be an object in { }.';
        merge(car, settings);
        return `Your car: ${JSON.stringify(car)}`;
      },
    },
    'door': {
      help: 'try the staff door',
      run: () => (badge.staff ? `Welcome back! Your locker says: ${flag}` : `Sorry, ${badge.name}, staff only.`),
    },
  });
}
