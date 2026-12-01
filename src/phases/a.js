// Apps and APIs for AI: a short bridge read inside Phase 5, after its story.
import WAPI from '../lessons/wapi.js';
import outputs from './outputs-a.json' with { type: 'json' };

export default { lessons: WAPI.map((l) => ({ ...l, autoFocus: true })), outputs };
