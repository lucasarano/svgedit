import { test, expect } from './fixtures.js'
import { setSvgSource, visitAndApproveStorage } from './helpers.js'

const shapes = {
  line: '<line id="shape" x1="80" y1="120" x2="300" y2="200" stroke="black" stroke-width="1"/>',
  polyline: '<polyline id="shape" points="80,120 300,200 350,100" fill="none" stroke="black" stroke-width="1"/>'
}

for (const [name, shape] of Object.entries(shapes)) {
  test(`a ${name} keeps a stroke width of 1 when the field is set to 0`, async ({ page }) => {
    await visitAndApproveStorage(page)
    await setSvgSource(page, `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480">${shape}</svg>`)
    await page.evaluate(() => window.svgEditor.svgCanvas.selectOnly([document.getElementById('shape')], true))
    const target = page.locator('#shape')
    const input = page.locator('#stroke_width input')

    await input.fill('6')
    await input.press('Enter')
    await expect(target).toHaveAttribute('stroke-width', '6')
    await input.fill('0')
    await input.press('Enter')
    await expect(target).toHaveAttribute('stroke-width', '1')
    await expect(input).toHaveValue('1')

    await input.press('ArrowDown')
    await expect(target).toHaveAttribute('stroke-width', '1')
    await expect(input).toHaveValue('1')
  })
}

test('a rectangle can still have a stroke width of 0', async ({ page }) => {
  await visitAndApproveStorage(page)
  await setSvgSource(page, `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480">
    <rect id="shape" x="80" y="120" width="120" height="80" fill="red" stroke="black" stroke-width="6"/>
  </svg>`)
  await page.evaluate(() => window.svgEditor.svgCanvas.selectOnly([document.getElementById('shape')], true))
  const input = page.locator('#stroke_width input')
  await input.fill('0')
  await input.press('Enter')
  await expect(page.locator('#shape')).toHaveAttribute('stroke-width', '0')
})
