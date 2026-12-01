import P5A from '../lessons/p5a.js';
import P5A2 from '../lessons/p5a2.js';
import P5B from '../lessons/p5b.js';
import P5C from '../lessons/p5c.js';
import story from '../stories/p5.js';
import project from '../projects/p5.js';
import outputs from './outputs-p5.json' with { type: 'json' };

const focus = (ls) => ls.map((l) => ({ ...l, autoFocus: true }));   // Phase 5 lessons frame each step on its own objects

export default { lessons: focus([...P5A, ...P5A2, ...P5B, ...P5C]), story, project, outputs };
