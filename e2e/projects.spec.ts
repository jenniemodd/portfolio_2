import { test, expect } from '@playwright/test'
import { projects } from '../src/data/project'

// Räkna ut hur många projekt som finns i varje kategori
const totalCount = projects.length
const marketingCount = projects.filter(
  (project) => project.category === 'Digital marknadsföring',
).length

test.describe('Projektfilter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('visar bara projekt i vald kategori', async ({ page }) => {
    const section = page.locator('#projects')
    const filterButton = section.getByRole('button', { name: 'Digital marknadsföring' })

    await filterButton.click()

    // Knappen ska vara markerad som aktiv
    await expect(filterButton).toHaveAttribute('aria-pressed', 'true')

    // Rätt antal projekt ska visas
    await expect(section.getByRole('article')).toHaveCount(marketingCount)

    // Ett marknadsföringsprojekt ska synas, men inte ett utvecklingsprojekt
    await expect(section.getByRole('heading', { name: 'Destination Funäsfjällen' })).toBeVisible()
    await expect(section.getByRole('heading', { name: 'Packlistan' })).toBeHidden()
  })

  test('visar alla projekt igen efter "Rensa val"', async ({ page }) => {
    const section = page.locator('#projects')
    const clearButton = section.getByRole('button', { name: 'Rensa val' })

    await section.getByRole('button', { name: 'Digital marknadsföring' }).click()
    await expect(section.getByRole('article')).toHaveCount(marketingCount)

    await clearButton.click()

    await expect(section.getByRole('article')).toHaveCount(totalCount)
    await expect(section.getByRole('button', { name: 'Alla' })).toHaveAttribute('aria-pressed', 'true')
    await expect(clearButton).toBeDisabled()
  })
})