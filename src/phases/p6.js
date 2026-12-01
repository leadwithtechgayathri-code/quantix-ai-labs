import P6A from '../lessons/p6a.js';
import P6B from '../lessons/p6b.js';
import P6C from '../lessons/p6c.js';
import story from '../stories/p6.js';
import project from '../projects/p6.js';
import outputs from './outputs-p6.json' with { type: 'json' };

const focus = (ls) => ls.map((l) => ({ ...l, autoFocus: true }));   // frame each step on its own objects

export default { lessons: focus([...P6A, ...P6B, ...P6C]), story, project, outputs };
