import P10A from '../lessons/p10a.js';
import P10B from '../lessons/p10b.js';
import P10C from '../lessons/p10c.js';
import P10D from '../lessons/p10d.js';
import story from '../stories/p10.js';
import project from '../projects/p10.js';
import outputs from './outputs-p10.json' with { type: 'json' };

const focus = (ls) => ls.map((l) => ({ ...l, autoFocus: true }));   // frame each step on its own objects

export default { lessons: focus([...P10A, ...P10B, ...P10C, ...P10D]), story, project, outputs };
