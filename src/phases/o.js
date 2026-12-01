import OPS from '../lessons/opsbasics.js';
import outputs from './outputs-o.json' with { type: 'json' };

export default { lessons: OPS.map((l) => ({ ...l, autoFocus: true })), outputs };
