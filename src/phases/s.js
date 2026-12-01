import SYS from '../lessons/sys.js';
import outputs from './outputs-s.json' with { type: 'json' };

export default { lessons: SYS.map((l) => ({ ...l, autoFocus: true })), outputs };
