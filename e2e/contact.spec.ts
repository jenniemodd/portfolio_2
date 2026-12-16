import { test, expect } from '@playwright/test'

test.describe('Kontaktformulär', () => {
  // Körs före varje test i den här gruppen
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('visar felmeddelanden när formuläret skickas tomt', async ({ page }) => {
    await page.getByRole('button', { name: 'Skicka meddelande' }).click()

    await expect(page.getByText('Fyll i ditt namn.')).toBeVisible()
    await expect(page.getByText('Fyll i din e-postadress.')).toBeVisible()
    await expect(page.getByText('Skriv ett meddelande.')).toBeVisible()
  })

  test('visar fel vid ogiltig e-postadress', async ({ page }) => {
    await page.getByLabel('E-post').fill('inte-en-epost')
    await page.getByRole('button', { name: 'Skicka meddelande' }).click()

    await expect(page.getByText('Ange en giltig e-postadress.')).toBeVisible()
  })

  test('tar bort felmeddelandet när användaren börjar skriva', async ({ page }) => {
    await page.getByRole('button', { name: 'Skicka meddelande' }).click()
    await expect(page.getByText('Fyll i ditt namn.')).toBeVisible()

    await page.getByLabel('Namn').fill('Jennie')

    await expect(page.getByText('Fyll i ditt namn.')).toBeHidden()
  })
})

  test('skickar formuläret och visar ett tack', async ({ page }) => {
    // Fånga upp alla anrop till Formspree och svara med "det gick bra"
    await page.route('**/formspree.io/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      })
    })

    // Fyll i alla fält
    await page.getByLabel('Namn').fill('Testa Testsson')
    await page.getByLabel('E-post').fill('test@exempel.se')
    await page.getByLabel('Telefon').fill('070-123 45 67')
    await page.getByLabel('Ämne').fill('Ny hemsida')
    await page.getByLabel('Vad har du på hjärtat?').fill('Hej! Jag vill ha hjälp.')

    await page.getByRole('button', { name: 'Skicka meddelande' }).click()

    // Tack-vyn ska visas
    await expect(page.getByText('Ditt meddelande är skickat.')).toBeVisible()
  })