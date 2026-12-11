import { ACTS_WALK } from './walks/acts';
import { JOHN_WALK } from './walks/john';
import { Stop, Walk } from './walks/types';

export type {
  ImaginativeViewpoint,
  KeyTerm,
  ScriptureVerse,
  Source,
  Stop,
  StopLighting,
  TwoClaims,
  Walk,
} from './walks/types';
export { ACTS_WALK } from './walks/acts';
export { JOHN_WALK } from './walks/john';

/**
 * All registered Walkable Commentary walks (both published and draft stops may live here;
 * public UI always reads through `getPublishedWalks()` / `findWalkById()`).
 */
export const WALKS: Walk[] = [JOHN_WALK, ACTS_WALK];

/**
 * Returns only reviewed stops for public builds—draft content never appears in the app.
 */
export function getPublishedStops(walk: Walk): Stop[] {
  return walk.stops.filter((stop) => stop.reviewStatus === 'reviewed');
}

export function getPublishedWalks(): Walk[] {
  return WALKS.map((walk) => ({
    ...walk,
    stops: getPublishedStops(walk),
  })).filter((walk) => walk.stops.length > 0);
}

export function findWalkById(walkId: string): Walk | undefined {
  return getPublishedWalks().find((w) => w.id === walkId);
}
