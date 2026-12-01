import P7A from '../lessons/p7a.js';
import P7B from '../lessons/p7b.js';
import P7C from '../lessons/p7c.js';
import P7D from '../lessons/p7d.js';
import story from '../stories/p7.js';
import project from '../projects/p7.js';
import outputs from './outputs-p7.json' with { type: 'json' };

const focus = (ls) => ls.map((l) => ({ ...l, autoFocus: true }));   // frame each step on its own objects

export default { lessons: focus([...P7A, ...P7B, ...P7C, ...P7D]), story, project, outputs };
