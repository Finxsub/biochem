import assert from 'node:assert/strict'
import test from 'node:test'
import {lessons} from '../src/content.js'
import {layout} from '../src/models/layout.js'

test('Each pathway has one visible, distinct anchor per step and valid links',()=>{
  const checkPoint=p=>assert.ok(p?.length===3&&p.every(Number.isFinite))
  for(const {id,steps} of lessons){
    if(id==='tca')continue // Dedicated mitochondrial scene
    const {points,links}=layout(id,steps.length)
    assert.equal(points.length,steps.length,id)
    points.forEach((p,i)=>{
      checkPoint(p)
      assert.ok(steps[i].product,id)
      assert.ok(Math.abs(p[0])<=1.9&&Math.abs(p[1])<=1.1,id)
      for(const q of points.slice(0,i)){
        assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])>.7,id)
      }
    })
    for(const [a,b,...bend] of links){
      assert.notEqual(a,b,id)
      checkPoint(points[a])
      checkPoint(points[b])
      bend.forEach(checkPoint)
    }
  }
})

test('Parallel routes are distinct and cycles return to their correct entry point',()=>{
  const edges=id=>layout(id,lessons.find(l=>l.id===id).steps.length).links.map(([a,b])=>[a,b])
  assert.deepEqual(edges('etc'),[[0,2],[1,2],[2,3]])
  assert.deepEqual(edges('lipoproteins'),[[0,1],[2,3]])
  assert.deepEqual(edges('folate'),[[0,1],[1,2],[1,3]])
  assert.deepEqual(edges('glutathione').at(-1),[2,0])
  assert.deepEqual(edges('urea').at(-1),[4,1])
  assert.deepEqual(edges('oxidation').at(-1),[5,2])
})
