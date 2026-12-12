import test from 'node:test'
import assert from 'node:assert/strict'
import { adaptiveScale } from '../src/resolution.js'

function sample(rate, frames, fps) {
  let scale
  for (let i = 0; i < frames; i++) scale = rate(1 / fps)
  return scale
}

test('isolated loading stalls do not lower resolution', () => {
  const rate = adaptiveScale()
  for (let i = 0; i < 10; i++) {
    sample(rate, 2, 14)
    assert.equal(sample(rate, 32, 60), 1)
  }
})

test('sustained 30 FPS triggers a reduction in the first second and stays bounded', () => {
  const rate = adaptiveScale()
  const first = sample(rate, 30, 30)
  assert.ok(first < 1)
  const low = sample(rate, 120, 20)
  assert.ok(low < first && low >= 0.5)
  assert.equal(sample(rate, 120, 20), low)
})

test('recovery requires sustained smooth frames', () => {
  const rate = adaptiveScale()
  const reduced = sample(rate, 21, 30)
  assert.equal(sample(rate, 240, 60), reduced)
  assert.equal(sample(rate, 300, 60), 1)
})
