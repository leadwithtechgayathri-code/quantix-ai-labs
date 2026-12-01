import HB from '../lessons/harnessbasics.js';
import outputs from './outputs-h.json' with { type: 'json' };

export default { lessons: HB.map((l) => ({ ...l, autoFocus: true })), outputs };
