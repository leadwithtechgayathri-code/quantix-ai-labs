import P8A from '../lessons/p8a.js';
import P8B from '../lessons/p8b.js';
import P8C from '../lessons/p8c.js';
import P8D from '../lessons/p8d.js';
import story from '../stories/p8.js';
import project from '../projects/p8.js';
import outputs from './outputs-p8.json' with { type: 'json' };

const focus = (ls) => ls.map((l) => ({ ...l, autoFocus: true }));   // frame each step on its own objects

export default { lessons: focus([...P8A, ...P8B, ...P8C, ...P8D]), story, project, outputs };
