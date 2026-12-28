export const keyFor = (id, step) => id + ':' + step
export const blank = {saved:[], records:{}, notes:{}, visited:[]}

const ratings = ['again', 'hint', 'got']
const day = 86400000
const stepKeys = library => new Set(library.flatMap(l => l.steps.map((_, i) => keyFor(l.id, i))))

export function grade(previous, rating, now = Date.now()) {
  if (!ratings.includes(rating)) throw new RangeError('Unknown review rating')
  const streak = rating === 'got' ? (previous?.streak ?? 0) + 1 : 0
  const wait = streak ? Math.min(60, 3 ** (streak - 1)) * day : rating === 'hint' ? 3600000 : 600000
  return {streak, attempts:(previous?.attempts ?? 0) + 1, due:now + wait, last:now, rating}
}

export function upcoming(records, now = Date.now()) {
  return Object.entries(records)
    .filter(([, r]) => r.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([key]) => key)
}

export function mixedSet(library, records, size = 5, now = Date.now(), random = Math.random) {
  if (!Number.isSafeInteger(size) || size <= 0) return []
  const due = [], fresh = [], later = []
  for (const key of stepKeys(library)) {
    const record = records[key]
    if (!record) fresh.push(key)
    else if (record.due <= now) due.push(key)
    else later.push(key)
  }
  const result = []
  for (const pool of [due, fresh, later]) {
    // Draw without replacement, preserving priority between the groups.
    while (pool.length && result.length < size) {
      const index = Math.floor(random() * pool.length)
      result.push(pool[index])
      pool[index] = pool[pool.length - 1]
      pool.pop()
    }
  }
  return result
}

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const isTimestamp = n => Number.isSafeInteger(n) && n >= 0 && n <= 8640000000000000

function validRecord(record) {
  if (!isObject(record)) return false
  const {rating, streak, attempts, last, due} = record
  return ratings.includes(rating) &&
    Number.isSafeInteger(attempts) && attempts > 0 && attempts < Number.MAX_SAFE_INTEGER &&
    Number.isSafeInteger(streak) && streak >= 0 && streak <= attempts &&
    (rating === 'got') === (streak > 0) &&
    isTimestamp(last) && isTimestamp(due) && due > last
}

export function restore(text, library) {
  const state = JSON.parse(text)
  const ids = new Set(library.map(l => l.id))
  const keys = stepKeys(library)
  const lessonList = list => Array.isArray(list) && list.every(id => ids.has(id))
  const stepMap = (map, valid) => isObject(map) &&
    Object.entries(map).every(([key, value]) => keys.has(key) && valid(value))

  if (!isObject(state) || !lessonList(state.saved) || !lessonList(state.visited) ||
      !stepMap(state.notes, note => typeof note === 'string') || !stepMap(state.records, validRecord)) {
    throw new Error('Invalid study file')
  }
  return {
    saved: [...new Set(state.saved)],
    visited: [...new Set(state.visited)],
    notes: state.notes,
    records: state.records
  }
}
