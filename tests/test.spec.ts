import { test, expect } from '@playwright/test';

test('login to saucedemo and add product to cart', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await page.fill('#user-name', 'standard_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');
  await expect(page).toHaveURL(/inventory.html/);

  const firstProduct = page.locator('.inventory_item').first();
  await firstProduct.click();
  await page.click('#add-to-cart');
  await page.click('a.shopping_cart_link');
  await expect(page.locator('.cart_item')).toBeVisible();
  await expect(page.locator('.cart_item')).toContainText('1');
});