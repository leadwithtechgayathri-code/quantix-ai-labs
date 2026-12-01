import P9A from '../lessons/p9a.js';
import P9B from '../lessons/p9b.js';
import P9C from '../lessons/p9c.js';
import P9D from '../lessons/p9d.js';
import P9E from '../lessons/p9e.js';
import story from '../stories/p9.js';
import project from '../projects/p9.js';
import outputs from './outputs-p9.json' with { type: 'json' };

const focus = (ls) => ls.map((l) => ({ ...l, autoFocus: true }));   // frame each step on its own objects

export default { lessons: focus([...P9A, ...P9B, ...P9C, ...P9D, ...P9E]), story, project, outputs };
