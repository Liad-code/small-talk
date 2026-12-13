/**
 * The free taste for signed-in families without a subscription (owner, 2026-11-22):
 * a small part of every Step 1 track, plus (2026-12-13) Step 3 have/has, Step 5 was/were
 * and Step 7 Tony's Pizza. Pure + edge-safe — used by the middleware (lock)
 * and by the Step 1 menus (lock badges on everything else).
 */
const FREE_EXACT = new Set([
  '/step1', '/step1/track-a', '/step1/track-b', '/step1/track-c', '/step1/track-d',
  // the menus that lead to the free exercises below (everything else on them shows a lock)
  '/step3', '/step3/grammar', '/step5', '/step5/grammar', '/step7',
])
const FREE_PREFIXES = [
  '/step1/track-a/a1',      // A: letter learning page
  '/step1/track-a/group1',  // A: first letter group (all its exercises)
  '/step1/track-b/b1',      // B: sound learning page
  '/step1/track-b/group1',  // B: first sound box
  '/step1/track-c/c1',      // C: first two CVC exercises
  '/step1/track-c/c2',
  '/step1/track-d/numbers', // D: first two vocabulary categories
  '/step1/track-d/colors',
  '/step3/grammar/has-have',  // Step 3: have / has (all its exercises)
  '/step5/grammar/was-were',  // Step 5: was / were
  '/step7/pizzeria',          // Step 7: Tony's Pizza
]

export function isFreePath(pathname: string): boolean {
  const p = pathname.replace(/\/+$/, '') || '/'
  return FREE_EXACT.has(p) || FREE_PREFIXES.some(f => p === f || p.startsWith(f + '/'))
}

/** Request header the middleware sets to the rendered path (read by the paid gate in the step layouts). */
export const PATH_HEADER = 'x-st-path'
