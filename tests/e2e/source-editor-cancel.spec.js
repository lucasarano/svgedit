import { test, expect } from './fixtures.js'
import { setSvgSource, visitAndApproveStorage } from './helpers.js'

test('the source editor forgets text that was cancelled', async ({ page }) => {
  await visitAndApproveStorage(page)
  await setSvgSource(page, `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100">
    <g class="layer"><title>Layer 1</title>
      <rect id="kept" x="10" y="10" width="40" height="40" fill="#ff0000"/>
    </g>
  </svg>`)
  const saved = await page.evaluate(() => window.svgEditor.svgCanvas.getSvgString())

  const textarea = page.locator('#svg_source_textarea')
  await page.locator('#tool_source').click()
  await expect(textarea).toHaveValue(saved)
  await textarea.fill('<svg xmlns="http://www.w3.org/2000/svg"><circle id="dropped" r="5"/></svg>')
  await page.locator('#tool_source_cancel').click()
  await expect(textarea).toBeHidden()

  await page.locator('#tool_source').click()
  await expect(textarea).toHaveValue(saved)
  await page.locator('#tool_source_save').click()
  await expect(textarea).toBeHidden()
  await expect(page.locator('#svgcontent #kept')).toHaveCount(1)
  await expect(page.locator('#svgcontent #dropped')).toHaveCount(0)
})
