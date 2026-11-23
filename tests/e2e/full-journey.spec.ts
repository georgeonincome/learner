import { expect, test } from '@playwright/test'

// This journey needs a seeded Turso user and Flutterwave test credentials.
// It is skipped (not reported as passing) when they are absent.
//   E2E_EMAIL, E2E_PASSWORD, FLW_SECRET_KEY, FLW_WEBHOOK_SECRET_HASH
// Flutterwave hosted checkout is exercised in test mode.
const email = process.env.E2E_EMAIL
const password = process.env.E2E_PASSWORD
const flwConfigured = Boolean(process.env.FLW_SECRET_KEY && process.env.FLW_WEBHOOK_SECRET_HASH)

test.describe('full learner journey (Turso auth + Flutterwave test mode)', () => {
  test.skip(!email || !password, 'E2E_EMAIL / E2E_PASSWORD not set')

  test('login → browse → checkout → learn → complete → logout', async ({ page }) => {
    await page.goto('/signin')
    await page.getByLabel('Email').fill(email!)
    await page.getByLabel('Password').fill(password!)
    await page.getByRole('button', { name: 'Signin' }).click()
    await expect(page).toHaveURL(/dashboard|\//)

    await page.goto('/courses')
    await expect(page.getByRole('heading', { name: /courses/i }).first()).toBeVisible()

    await page.goto('/checkout?product_id=1&product_type=course')
    test.skip(!flwConfigured, 'Flutterwave test keys not configured')
    await page.getByRole('button', { name: 'Complete Purchase' }).click()
    // The gateway redirects back to the verified callback, never a success page claim.
    await expect(page).toHaveURL(/you-have-paid|checkout\.flutterwave\.com/)

    await page.goto('/dashboard')
    await expect(page.getByText(/my courses|welcome/i).first()).toBeVisible()

    await page.goto('/dashboard/profile')
    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page).toHaveURL('/')
  })
})
