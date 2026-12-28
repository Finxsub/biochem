import test from 'node:test'
import assert from 'node:assert/strict'
import {library, find, search, totalSteps, chapterOf, chapters} from '../src/catalog.js'

test('lesson links and review IDs stay unique and usable', () => {
  assert.equal(library[0].id,'tca')
  assert.equal(new Set(library.map(l => l.id)).size, library.length)
  assert.ok(library.length >= 62 && totalSteps >= 262)
  for (const lesson of library) {
    assert.match(lesson.id,/^[a-z0-9-]+$/)
    assert.equal(find(lesson.id),lesson)
    assert.ok(lesson.steps.length >= 2)
    assert.match(lesson.source.section,/Ch\. \d+/)
    for (const field of ['title','category','summary','clinical'])
      assert.ok(lesson[field]?.trim(),lesson.id + ' ' + field)
    assert.ok(lesson.table.length > 1)
    for (const row of lesson.table) {
      assert.equal(row.length,lesson.table[0].length,lesson.id)
      assert.ok(row.every(cell => typeof cell === 'string' && cell.trim()),lesson.id)
    }
    for (const step of lesson.steps) {
      for (const field of ['name','question','answer','hint','detail','clinical'])
        assert.ok(step[field]?.trim(),lesson.id + ' ' + step.name + ' ' + field)
      if (lesson.category === 'Metabolism') assert.ok(step.product?.trim(),lesson.id)
    }
  }
})

test('search ranks titles first and includes Greek symbols, subscripts and details', () => {
  assert.equal(search('  GLYCOLYSIS  ')[0].id, 'glycolysis')
  assert.equal(search('beta oxidation')[0].id, 'oxidation')
  assert.ok(search('B12').includes(find('folate-b12')))
  assert.ok(search('thiokinase').includes(find('tca')))
  assert.equal(search('  ').length, library.length)
  assert.deepEqual(search('no-such-lesson-xyz'), [])
})

test('each of the 33 reference chapters has a dedicated lesson', () => {
  const covered = new Set(library.map(chapterOf))
  assert.equal(chapters.length,33)
  assert.equal(covered.size,33)
  for (let chapter=1; chapter<=33; chapter++) assert.ok(covered.has(chapter),'chapter '+chapter)
})
