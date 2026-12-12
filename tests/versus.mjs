import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

// Use the actual WebRTC data channel and real animation frames in two isolated
// contexts. Both can run the standalone file with no web or signaling server.
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: [
    '--enable-gpu',
    '--enable-unsafe-swiftshader',
    '--disable-renderer-backgrounding',
    '--disable-background-timer-throttling',
  ],
})
try {
  const errors = []
  const url = process.env.GAME_URL || pathToFileURL('dist/index.html').href
  const pages = await Promise.all(
    [false, true].map(async (hasTouch) => {
      const page = await browser.newPage({
        hasTouch,
        viewport: hasTouch ? { width: 390, height: 844 } : { width: 960, height: 540 },
      })
      page.on('pageerror', (e) => errors.push(e.message))
      page.setDefaultTimeout(15000)
      await page.goto(url)
      await page.click('#versus')
      return page
    }),
  )
  const [host, guest] = pages
  const both = (fn) => Promise.all(pages.map(fn))
  const damaged = (page, id) =>
    page.waitForFunction(
      (id) => document.querySelector(id + ' .health strong').style.transform !== 'scaleX(1)',
      id,
    )
  // Allow the previous punch to finish and its combo window to expire.
  const recover = async () => {
    const time = Number(await host.textContent('#clock strong'))
    await host.waitForFunction((t) => Number(document.querySelector('#clock strong').textContent) <= t - 2, time)
  }
  const code = async (page) => {
    await page.waitForSelector('#vs-output:visible')
    const value = await page.inputValue('#vs-output')
    assert.ok(value.startsWith('KS1-'))
    return value
  }

  await host.click('#vs-local')
  assert.match(await host.textContent('#vs-p1 span'), /R T F · L Shift/)
  assert.match(await host.textContent('#vs-p2 span'), /O P L · R Shift/)
  await host.click('#vs-p2 .vs-lock')
  await host.click('#vs-p1 .vs-lock')
  await host.keyboard.down('ShiftLeft')
  await host.keyboard.press('KeyO')
  await damaged(host, '#you')
  assert.equal(await host.locator('#you strong').evaluate((n) => n.style.transform), 'scaleX(0.99)')
  await host.keyboard.up('ShiftLeft')
  await recover()
  await host.keyboard.down('ShiftRight')
  await host.keyboard.press('KeyR')
  await damaged(host, '#cpu')
  assert.equal(await host.locator('#cpu strong').evaluate((n) => n.style.transform), 'scaleX(0.99)')
  await host.keyboard.up('ShiftRight')
  await recover()
  await host.keyboard.press('Escape')
  await host.click('#vs-edit')
  await host.click('[aria-label="P1 Punch"]')
  await host.keyboard.press('a')
  assert.match(await host.textContent('#key-hint'), /reserved/)
  await host.keyboard.press('o')
  assert.match(await host.textContent('#key-hint'), /P2 Punch/)
  await host.keyboard.press('w')
  await host.click('#key-done')
  await host.click('#vs-resume')
  assert.match(await host.textContent('#local-keys'), /W T F/)
  await host.keyboard.type('wwt')
  await host.waitForFunction(() => document.querySelector('#call').textContent === 'Cyclone Kick')
  await host.keyboard.press('Escape')
  await host.click('#vs-back')
  assert.equal(await host.textContent('#cpu .name b'), 'CPU')
  assert.equal(await host.locator('#cpu strong').evaluate((n) => n.style.transform), 'scaleX(1)')

  await host.reload()
  await host.click('#versus')
  await host.click('#vs-local')
  assert.match(await host.textContent('#vs-p1 span'), /W T F/)
  await host.click('#vs-edit')
  await host.click('#key-reset')
  await host.click('#key-done')
  await host.waitForFunction(() => document.querySelector('#vs-p1 span').textContent.includes('R T F'))
  await host.click('#vs-back')
  await host.keyboard.press('p')
  await host.click('#vs-host')
  await guest.tap('#vs-join')
  await guest.fill('#vs-input', 'bad code')
  await guest.tap('#vs-accept')
  assert.match(await guest.textContent('#vs-message'), /complete invite/)
  await guest.fill('#vs-input', await code(host))
  await guest.tap('#vs-accept')
  await host.fill('#vs-input', await code(guest))
  await host.click('#vs-accept')
  await both((p) => p.waitForSelector('#vs-room:visible'))
  assert.ok(await guest.isDisabled('#vs-p1 .vs-lock'))
  assert.ok(await guest.isDisabled('#vs-arena button:last-child'))
  await guest.tap('#vs-p2 div button:last-child')
  await host.click('#vs-arena button:last-child')
  await guest.tap('#vs-p2 .vs-lock')
  await host.click('#vs-p1 .vs-lock')
  await both(async (p) => {
    await p.waitForSelector('#versus-panel', { state: 'hidden' })
    assert.equal(await p.getAttribute('#arena', 'data-stage'), 'cyber')
    assert.equal(await p.textContent('#cpu .name span'), 'Sora')
    await p.waitForFunction(() => /\d+ ms/.test(document.querySelector('#duel-status').textContent))
  })
  await guest.tap('[data-key="J"]')
  await both((p) => damaged(p, '#you'))
  await host.keyboard.type('jjk')
  await both((p) => damaged(p, '#cpu'))
  await host.keyboard.press('Escape')
  await guest.tap('#vs-resume')
  await both((p) => p.waitForSelector('#versus-panel', { state: 'hidden' }))
  for (let i = 0; i < 90 && !(await host.isVisible('#vs-rematch')); i++) {
    await host.keyboard.type('jjj')
    await host.waitForTimeout(330)
  }
  await both(async (p) => {
    await p.waitForSelector('#vs-rematch:visible')
    assert.equal(await p.textContent('#vs-title'), 'Hayate wins')
    assert.match(await p.textContent('#vs-score'), /2\s+—\s+0/)
  })
  await guest.tap('#vs-rematch')
  await host.click('#vs-rematch')
  await both(async (p) => {
    await p.waitForSelector('#versus-panel', { state: 'hidden' })
    assert.equal(await p.textContent('#clock span'), 'Round 1')
    assert.equal(await p.locator('#cpu strong').evaluate((n) => n.style.transform), 'scaleX(1)')
  })
  await guest.tap('#pause')
  await guest.tap('#vs-back')
  await host.waitForSelector('#vs-home:visible')
  assert.match(await host.textContent('#vs-message'), /Connection lost/)
  await host.click('#vs-back')
  await both(async (p) => {
    assert.equal(await p.getAttribute('#arena', 'data-stage'), 'dojo')
    assert.equal(await p.textContent('#cpu .name b'), 'CPU')
  })
  assert.deepEqual(errors, [])
  console.log('Local versus, direct WebRTC pairing, selection, combat, pause, rematch and disconnect passed.')
} finally {
  await browser.close()
}
