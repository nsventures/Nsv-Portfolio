/**
 * A random order that still favours the front of the list.
 *
 * The portfolio arrives newest-first. Showing the same sixteen on every visit
 * wastes a library of three thousand, but a flat shuffle would bury this
 * month's work under something from four years ago. This leans the randomness
 * towards the newer end instead.
 *
 * Efraimidis–Spirakis: give each item a key of U^(1/w) for a uniform U and a
 * weight w, then sort by key descending. That produces a genuine weighted
 * random permutation rather than a shuffle with a thumb on the scale — every
 * order remains possible, the newer ones are simply likelier.
 */
export function weightedShuffle<T>(items: T[], strength = 2): T[] {
  const n = items.length
  if (n < 2) return [...items]

  return items
    .map((item, index) => {
      // Newest gets 1 + strength, oldest gets 1. With the default that is a
      // 3:1 lean — noticeable, but nothing is ever excluded.
      const weight = 1 + strength * ((n - index) / n)
      const u = Math.random() || Number.EPSILON
      return { item, key: Math.pow(u, 1 / weight) }
    })
    .sort((a, b) => b.key - a.key)
    .map((entry) => entry.item)
}
