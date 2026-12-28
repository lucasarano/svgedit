import { test, expect } from './fixtures.js'
import { setSvgSource, visitAndApproveStorage } from './helpers.js'

test('Shift-click takes a group, a text or a link back out of the selection', async ({ page }) => {
  await visitAndApproveStorage(page)
  await setSvgSource(page, `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">
    <g class="layer"><title>Layer 1</title>
      <rect id="plain" x="20" y="20" width="60" height="40" fill="teal"/>
      <g id="group"><rect id="child" x="120" y="20" width="60" height="40" fill="orange"/></g>
      <text id="label" x="20" y="150" font-size="40"><tspan id="part">Label</tspan></text>
      <a id="link" href="https://example.com"><rect id="one" x="20" y="200" width="60" height="40"/><rect x="120" y="200" width="60" height="40"/></a>
    </g>
  </svg>`)
  const selected = () => page.evaluate(() =>
    window.svgEditor.svgCanvas.getSelectedElements().filter(Boolean).map(el => el.id).sort()
  )

  await page.locator('#plain').click()
  for (const [shape, target] of [['#child', 'group'], ['#part', 'label'], ['#one', 'link']]) {
    await page.locator(shape).click({ modifiers: ['Shift'] })
    await expect.poll(selected).toEqual([target, 'plain'])
    await page.locator(shape).click({ modifiers: ['Shift'] })
    await expect.poll(selected).toEqual(['plain'])
  }
})
