import test from 'node:test'
import assert from 'node:assert/strict'
import {blank, grade, keyFor, mixedSet, restore, upcoming} from '../src/review.js'

const library = [
  {id:'tca', steps:[{}, {}, {}]},
  {id:'dna-repair', steps:[{}, {}, {}]}
]
const now = Date.UTC(2026, 0, 15)
const day = 86400000
const got = grade(undefined, 'got', now)
const backup = {
  saved: ['tca'], visited: ['tca', 'dna-repair'],
  notes: {'dna-repair:1':'β chain\nReview this', 'tca:2':''},
  records: {'tca:0':got, 'dna-repair:1':grade(undefined, 'hint', now)}
}
const roundTrip = state => restore(JSON.stringify(state), library)

test('successful recalls advance through 1, 3, 9, 27 and up to 60 days', () => {
  let previous
  for (const [i, days] of [1, 3, 9, 27, 60, 60].entries()) {
    const time = previous?.due ?? now
    const record = grade(previous, 'got', time)
    assert.deepEqual(record, {streak:i+1, attempts:i+1, last:time, due:time+days*day, rating:'got'})
    previous = record
  }
})

test('a miss or help resets the streak and retains total attempts', () => {
  for (const [rating, wait] of [['again', 600000], ['hint', 3600000]]) {
    const retry = grade(got, rating, got.due)
    assert.deepEqual(retry, {streak:0, attempts:2, rating, last:got.due, due:got.due+wait})
    assert.equal(grade(retry, 'got', retry.due).streak, 1)
  }
  assert.equal(got.streak, 1)
  assert.throws(() => grade(got, 'other'), RangeError)
})

test('the due queue is inclusive and oldest first', () => {
  const records = {'tca:0':got, 'tca:1':grade(null, 'again', now), 'tca:2':grade(null, 'hint', now)}
  assert.deepEqual(upcoming(records, now+599999), [])
  assert.deepEqual(upcoming(records, now+600000), ['tca:1'])
  assert.deepEqual(upcoming(records, got.due), ['tca:1', 'tca:2', 'tca:0'])
})

test('mixed practice draws due, then unseen, then future steps without duplicates', () => {
  const records = {
    'tca:0':got, 'tca:1':grade(null, 'got', now-day),
    'dna-repair:0':got, 'dna-repair:1':grade(null, 'again', now-day),
    'removed:0':got
  }
  const first = mixedSet(library, records, 5, now, () => 0)
  assert.deepEqual(first, ['tca:1', 'dna-repair:1', 'tca:2', 'dna-repair:2', 'tca:0'])
  const last = mixedSet(library, records, 6, now, () => .99)
  assert.deepEqual(last, ['dna-repair:1', 'tca:1', 'dna-repair:2', 'tca:2', 'dna-repair:0', 'tca:0'])
  assert.equal(mixedSet(library, records).length, 5)
  assert.equal(mixedSet([...library, library[0]], {}, 100).length, 6)
  assert.deepEqual(mixedSet(library, records, 0), [])
  assert.deepEqual(mixedSet([], records), [])
})

test('existing backup format preserves notes, bookmarks, and review history', () => {
  assert.equal(keyFor('dna-repair', 1), 'dna-repair:1')
  assert.deepEqual(roundTrip(blank), blank)
  assert.deepEqual(roundTrip(backup), backup)
  assert.deepEqual(roundTrip({...backup, saved:['tca', 'tca']}), backup)
})

test('malformed or foreign backups are rejected before applying any records', () => {
  assert.throws(() => restore('{', library))
  for (const state of [
    null, true, [], {}, {...blank, visited:null}, {...blank, saved:['removed']},
    {...blank, notes:[]}, {...blank, records:''}, {...blank, records:null},
    {...blank, notes:{'tca:3':'off by one'}}, {...blank, notes:{'tca:1':{}}},
    {...blank, records:{'tca:-1':got}}, {...blank, records:{'bad:0':got}},
    {...blank, records:{'tca:0':null}}, {...blank, notes:{['__proto__']:'x'}}
  ]) assert.throws(() => roundTrip(state), /Invalid study file/)
})

test('invalid ratings, streaks and timestamps cannot enter the schedule', () => {
  for (const change of [
    {rating:'easy'}, {rating:'hint'}, {streak:0}, {streak:2}, {attempts:0},
    {attempts:1.5}, {attempts:Number.MAX_SAFE_INTEGER}, {last:-1}, {last:'0'},
    {due:now}, {due:now-1}, {due:Number.MAX_SAFE_INTEGER}, {due:undefined}
  ]) {
    const records = {'tca:0':{...got, ...change}}
    assert.throws(() => roundTrip({...backup, records}), /Invalid study file/)
  }
})
