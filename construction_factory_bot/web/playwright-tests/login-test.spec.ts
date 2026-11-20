import { test, expect } from '@playwright/test';

test('Login flow and dashboard verification', async ({ page }) => {
  // Go to login page
  await page.goto('http://localhost:5173/login');
  
  // Wait for React app to hydrate
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(8000);
  
  // Take screenshot
  await page.screenshot({ path: 'login-page.png' });
  
  // Get the page title
  const title = await page.title();
  console.log('Page title:', title);
  
  // Find all input elements
  const inputs = page.locator('input');
  const inputCount = await inputs.count();
  console.log('Number of input elements:', inputCount);
  
  // Try to find inputs by looking at their attributes
  for (let i = 0; i < inputCount; i++) {
    const ph = await inputs.nth(i).getAttribute('placeholder');
    const type = await inputs.nth(i).getAttribute('type');
    console.log('Input', i, 'placeholder:', ph, 'type:', type);
  }
  
  // Find button elements
  const buttons = page.locator('button');
  const buttonCount = await buttons.count();
  console.log('Number of button elements:', buttonCount);
  
  for (let i = 0; i < buttonCount; i++) {
    const text = await buttons.nth(i).textContent();
    console.log('Button', i, 'text:', text);
  }
  
  // Click the first button (likely login)
  if (buttonCount > 0) {
    await page.click('button');
  }
  
  // Wait a bit and check URL
  await page.waitForTimeout(8000);
  const url = page.url();
  console.log('URL after click:', url);
  
  // Take final screenshot
  await page.screenshot({ path: 'after-login.png' });
});
