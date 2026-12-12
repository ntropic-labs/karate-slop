import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, hasTouch: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window)
    let gameLoop,
      now = performance.now()
    window.requestAnimationFrame = (fn) => {
      if (fn.name === 'frame') {
        gameLoop = fn
        return 0
      }
      return request(fn)
    }
    window.advance = (frames) => {
      for (let i = 0; i < frames; i++) {
        // Like the browser, consume each frame request exactly once.
        const callback = gameLoop
        gameLoop = null
        if (!callback) throw new Error('The game stopped requesting animation frames')
        callback((now += 55))
      }
    }
  })
  const advance = (frames) => page.evaluate((n) => window.advance(n), frames)
  const click = (sel) => page.locator(sel).click({ timeout: 4000 })
  const read = (sel) => page.locator(sel).textContent()
  await page.goto(process.env.GAME_URL || 'http://localhost:5173', { waitUntil: 'networkidle' })
  await page.locator('#boot').waitFor({ state: 'detached', timeout: 10000 })
  assert.equal(await page.title(), 'Karate Slop — Sunset Dojo')
  assert.equal(await page.locator('#arena').getAttribute('data-stage'), 'dojo')
  assert.equal(await page.locator('#cpu strong').evaluate((n) => n.style.transform), 'scaleX(1)')
  await advance(2)
  await page.keyboard.type('jjk')
  await advance(24)
  assert.equal(await read('#hits'), '3 Hits')
  assert.equal(await read('#call'), 'Cyclone Kick')
  await page.keyboard.press('Escape')
  assert.equal(await read('h1'), 'Paused')
  const hp = () => page.locator('#cpu strong').evaluate((n) => n.style.transform)
  const prev = await hp()
  await click('#continue')
  // Changing the scenery must not restart a round or mutate the saved match in practice.
  const stage = () => page.locator('#arena').getAttribute('data-stage')
  await page.keyboard.press('v')
  const locations = ['dojo', 'cyber', 'grove', 'ice', 'volcano', 'sakura', 'sand']
  assert.equal(await page.locator('#gallery button').count(), locations.length)
  for (const id of locations) {
    assert.equal(await page.locator('#gallery [aria-pressed=true]').getAttribute('data-id'), id)
    await advance(1)
    await page.keyboard.press('ArrowRight')
  }
  await page.keyboard.press('r')
  assert.notEqual(await read('#arena-name'), 'Sunset Dojo')
  await page.keyboard.press('Escape')
  assert.equal(await stage(), 'dojo')
  assert.equal(await hp(), prev)
  await click('#venues')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  assert.equal(await stage(), 'cyber')
  assert.equal(await page.title(), 'Karate Slop — Neon Heights')
  assert.equal(await hp(), prev)
  await click('#pause')
  await advance(12)
  assert.equal(await hp(), prev)
  await click('#learn')
  assert.equal(await read('h1'), 'Combos')
  await click('#practice')
  await advance(2)
  assert.equal(await read('#clock span'), 'Practice')
  await page.setViewportSize({ width: 390, height: 844 })
  await advance(1)
  await page.locator('#venues').tap()
  await page.locator('[data-id=ice]').tap()
  await page.locator('#confirm-stage').tap()
  assert.equal(await stage(), 'ice')
  await page.locator('[data-key=L]').tap()
  await advance(23)
  assert.equal(await read('#call'), 'Thunder Rush')
  assert.equal(await hp(), 'scaleX(1)')
  await click('#list')
  await click('#practice')
  await advance(2)
  assert.equal(await read('#clock span'), 'Round 1')
  assert.equal(await stage(), 'cyber')
  assert.equal(await hp(), prev)
  await page.keyboard.press('m')
  assert.equal(await page.locator('#mute').getAttribute('aria-label'), 'Unmute')
  await click('#pause')
  await click('#restart')
  await advance(2)
  assert.equal(await hp(), 'scaleX(1)')
  // The keyboard and touch picker both change the animated preview.
  await page.keyboard.press('f')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.locator('#pick-player button:last-child').tap()
  await page.locator('#pick-player button:last-child').tap()
  assert.equal(await read('#pick-player strong'), 'Sora')
  assert.equal(await read('#pick-rival strong'), 'Daigo')
  await click('#pick-arena')
  await click('[data-id=grove]')
  await click('#confirm-stage')
  assert.equal(await stage(), 'grove')
  assert.equal(await read('#pick-player strong'), 'Sora')
  await click('#confirm')
  await advance(1)
  assert.equal(await read('#you .name span'), 'Sora')
  assert.equal(await read('#cpu .name span'), 'Daigo')
  await click('#list')
  assert.equal(await page.locator('#move-list .row').count(), 11)
  assert.deepEqual(await page.locator('.techniques strong').allTextContents(), [
    'Fox Hook',
    'Swallow Turn',
    'Blossom Spiral',
  ])
  await click('#practice')
  await click('#select')
  await page.keyboard.press('d')
  await click('#confirm')
  await page.keyboard.press('l')
  await advance(15)
  assert.equal(await read('#call'), 'Earth Splitter')
  await click('#list')
  await click('#practice')
  await advance(1)
  assert.equal(await read('#you .name span'), 'Sora')
  assert.equal(await read('#cpu .name span'), 'Daigo')
  await page.keyboard.press('l')
  await advance(20)
  assert.equal(await read('#call'), 'Blossom Spiral')
  const afterSpecial = await hp()
  assert.notEqual(afterSpecial, 'scaleX(1)')
  await page.keyboard.press('f')
  await page.keyboard.press('a')
  await page.keyboard.press('Escape')
  await advance(1)
  assert.equal(await read('#you .name span'), 'Sora')
  assert.equal(await hp(), afterSpecial)
  await page.reload({ waitUntil: 'networkidle' })
  await advance(1)
  assert.equal(await read('#you .name span'), 'Sora')
  assert.equal(await read('#cpu .name span'), 'Daigo')
  assert.equal(await stage(), 'grove')
  await page.keyboard.press('f')
  await page.keyboard.type('aaa')
  assert.equal(await read('#pick-player strong'), 'Yuna')
  await page.keyboard.press('Enter')
  await advance(1)
  await page.keyboard.press('c')
  assert.deepEqual(await page.locator('.techniques strong').allTextContents(), [
    'Crane Wing',
    'Moonrise',
    'Moonfall',
  ])
  for (const [width, height] of [
    [390, 844],
    [640, 360],
    [960, 540],
  ]) {
    await page.setViewportSize({ width, height })
    const fits = await page
      .locator('#menu')
      .evaluate((m) => m.scrollHeight <= m.clientHeight && m.scrollWidth <= m.clientWidth)
    assert.ok(fits, 'Combo guide fits ' + width + ' by ' + height)
  }
  await click('#practice')
  await page.locator('[data-key=K]').tap()
  await advance(3)
  assert.equal(await read('#call'), 'Crane Wing')
  await page.keyboard.press('k')
  await advance(11)
  assert.equal(await read('#call'), 'Moonrise')
  assert.equal(await read('#hits'), '2 Hits')
  await advance(9)
  await page.keyboard.press('l')
  await advance(22)
  assert.equal(await read('#call'), 'Moonfall')
  assert.equal(await read('#hits'), '5 Hits')
  // A tournament can be paused or left without changing the quick match.
  await click('#list')
  await click('#practice')
  await advance(1)
  const quickHp = await hp()
  await page.keyboard.press('t')
  assert.equal(await read('#tour-name'), 'Yuna')
  assert.equal(await page.locator('#rungs li').count(), 7)
  assert.equal(await read('#rungs li:first-child strong'), 'Raizan')
  await page.keyboard.press('d')
  assert.equal(await read('#tour-name'), 'Hayate')
  await page.locator('#tour-go').tap()
  await advance(1)
  assert.equal(await stage(), 'dojo')
  assert.equal(await read('#clock span'), 'Fight 1/7')
  await page.keyboard.type('fv')
  assert.equal(await page.locator('dialog[open]').count(), 0)
  await click('#tournament')
  assert.equal(await read('#tour-go'), 'Resume')
  await click('#tour-exit')
  assert.equal(await stage(), 'grove')
  assert.equal(await read('#you .name span'), 'Yuna')
  assert.equal(await hp(), quickHp)
  await page.reload({ waitUntil: 'networkidle' })
  await advance(1)
  await click('#tournament')
  assert.equal(await read('#tour-go'), 'Continue')
  assert.equal(await read('#tour-name'), 'Hayate')
  await click('#tour-new')
  await click('#tour-exit')
  assert.equal(await read('#tour-go'), 'Continue')
  // Finish the fight inside the frame loop so the ladder transition is exercised.
  await click('#tour-go')
  await page.setViewportSize({ width: 480, height: 300 })
  for (let i = 0; i < 40 && !(await page.locator('#ladder').isVisible()); i++) {
    await page.keyboard.type('jjj')
    await advance(12)
  }
  assert.equal(await read('#tour-go'), 'Next fight')
  await page.locator('#tour-go').tap()
  assert.equal(await read('#clock span'), 'Fight 2/7')
  await page.keyboard.down('d')
  await advance(21)
  await page.keyboard.up('d')
  assert.notEqual(await read('#clock strong'), '99')
  await page.keyboard.type('jjk')
  await advance(12)
  assert.notEqual(await hp(), 'scaleX(1)')
  // Change graphics mid-tournament without resetting the fight.
  await page.setViewportSize({ width: 1440, height: 900 })
  await advance(1)
  await click('#pause')
  const health = await hp()
  const bufferWidth = () => page.locator('#arena').evaluate((canvas) => canvas.width)
  const fullWidth = await bufferWidth()
  await click('#performance-mode')
  assert.ok((await bufferWidth()) < fullWidth)
  await click('#continue')
  assert.equal(await hp(), health)
  assert.equal(await read('#clock span'), 'Fight 2/7')
  await advance(1)
  await page.reload({ waitUntil: 'networkidle' })
  await click('#pause')
  assert.equal(await page.locator('#performance-mode').getAttribute('aria-pressed'), 'true')
  assert.ok((await bufferWidth()) <= 1280)
  await click('#performance-mode')
  assert.equal(await bufferWidth(), 1440)
  assert.deepEqual(errors, [])
  console.log(
    'Browser controls, combos, pause, practice, touch, mute, restart, fighter and arena selection, saved arena, matchup and tournament passed.',
  )
} finally {
  await browser.close()
}
