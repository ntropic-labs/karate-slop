import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

for (const blocked of [false, true]) {
  const policy = blocked ? 'document-user-activation-required' : 'no-user-gesture-required'
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader', '--autoplay-policy=' + policy],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 720, height: 405 }, hasTouch: true })
    await page.addInitScript(() => {
      // Sample the signal sent to the speakers, so a running but silent context fails the test.
      const connect = AudioNode.prototype.connect
      AudioNode.prototype.connect = function (target, ...args) {
        if (target === this.context.destination) {
          const analyser = this.context.createAnalyser()
          connect.call(this, analyser)
          const samples = new Float32Array(analyser.fftSize)
          window.hasAudio = () => {
            analyser.getFloatTimeDomainData(samples)
            return samples.some((sample) => Math.abs(sample) > 0.0005)
          }
        }
        return connect.call(this, target, ...args)
      }
    })
    await page.goto(process.env.GAME_URL || 'http://localhost:5173', { waitUntil: 'networkidle' })
    await page.locator('#boot').waitFor({ state: 'detached' })
    const play = page.locator('#start-music')
    if (blocked) {
      await play.waitFor({ state: 'visible' })
      assert.equal(await page.evaluate(() => window.hasAudio()), false)
      await page.touchscreen.tap(360, 202)
    }
    await page.waitForFunction(() => window.hasAudio?.())
    await play.waitFor({ state: 'hidden' })
    await page.waitForTimeout(1200)
    assert.equal(await page.textContent('#clock strong'), '99')
    await page.keyboard.press('j')
    await page.waitForFunction(() => document.querySelector('#clock strong').textContent !== '99')
  } finally {
    await browser.close()
  }
}
console.log('Startup music, tap to enable sound and first-input round start passed.')
