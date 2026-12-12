import { expect, test } from '@playwright/test'

test('direct family links work before and after hydration and across history', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  let imageRequests = 0
  page.on('request', (request) => {
    if (request.url().endsWith('/images/golden-hour.webp')) imageRequests++
  })
  await page.goto('/#family')
  const title = page.getByRole('heading', { name: /Four of us/ })
  await expect(title).toBeInViewport()
  // Let the initial smooth scroll settle before Chrome saves its reload position.
  const porch = page.getByRole('link', { name: 'Back to the porch' })
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY))
    .toBe(0)
  expect(imageRequests).toBe(1)
  await page.reload()
  await expect(title).toBeInViewport()
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY))
    .toBe(0)
  await porch.click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await page.goBack()
  await expect(title).toBeInViewport({ ratio: 1 })
  await page.goForward()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await page.getByRole('link', { name: 'Meet our family' }).click()
  await expect(title).toBeInViewport()
  expect(errors).toEqual([])
})

test.describe('static HTML', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  test('the family and artwork are available without JavaScript', async ({ page }) => {
    await page.goto('/#family')
    await expect(page.getByRole('heading', { name: /Four of us/ })).toBeInViewport()
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(4)
    await expect(page.getByRole('button')).toHaveCount(0)
    await expect(page.locator('link[rel=preload][href="/images/golden-hour.webp"]')).toHaveCount(1)
    for (const selector of ['.brand img', '#scene-image']) {
      await page.locator(selector).evaluate((image: HTMLImageElement) => image.decode())
    }
  })
})

test('missing paths return the branded 404 with a working way home', async ({ page }) => {
  const response = await page.goto('/missing/trail')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Wandered off the trail?' })).toBeVisible()
  await page.getByRole('link', { name: /Back to the porch/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('scene controls pause and resume real animation and reset pointer movement', async ({
  page,
}) => {
  await page.goto('/')
  const hour = page.getByRole('button', { name: 'Blue hour' })
  await hour.press('Enter')
  await expect(hour).toHaveAttribute('aria-pressed', 'true')
  const image = page.locator('#scene-image')
  const offset = () => image.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)
  await page.mouse.move(1150, 240)
  await expect.poll(offset).toBeLessThan(-1)
  await page.getByRole('button', { name: 'Pause motion' }).press('Enter')
  const firefly = page.locator('.fireflies i').first()
  const animationTime = () => firefly.evaluate((el) => Number(el.getAnimations()[0]?.currentTime))
  await expect.poll(() => firefly.evaluate((el) => el.getAnimations()[0]?.playState)).toBe('paused')
  expect(await offset()).toBe(0)
  await page.mouse.move(100, 400)
  const pausedAt = await animationTime()
  await page.getByRole('button', { name: 'Resume motion' }).press('Enter')
  await expect.poll(animationTime).toBeGreaterThan(pausedAt)
  expect(await offset()).toBe(0)
  await page.mouse.move(101, 400)
  await expect.poll(offset).toBeGreaterThan(1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.getByRole('button', { name: 'Reduced motion' })).toBeDisabled()
  expect(await firefly.evaluate((el) => el.getAnimations().length)).toBe(0)
  await expect(image).toHaveCSS('transform', 'none')
})

for (const [width, height] of [
  [1280, 900],
  [820, 740],
  [390, 844],
  [320, 568],
]) {
  test(`landing page reflows at ${width}px with enlarged text`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'Reduced motion' })).toBeDisabled()
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: testInfo.outputPath('landing.png'), fullPage: true })
    for (const scale of [1, 2]) {
      if (scale === 2) {
        await page.evaluate(() => {
          const sizes = Array.from(document.querySelectorAll<HTMLElement>('body *'), (el) => ({
            el,
            size: parseFloat(getComputedStyle(el).fontSize),
          }))
          for (const { el, size } of sizes) el.style.fontSize = size * 2 + 'px'
        })
      }
      const layout = await page.evaluate(() => {
        const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          headingCovered: rect('.site-header').bottom > rect('.hero-copy .eyebrow').top,
          controlsOverlap: rect('#hero-note').bottom > rect('.hero-bottom').top,
          clipped: rect('.family-link').bottom > rect('.hero').bottom,
        }
      })
      expect(layout, `text scale ${scale}`).toEqual({
        overflow: false,
        headingCovered: false,
        controlsOverlap: false,
        clipped: false,
      })
    }
  })
}
