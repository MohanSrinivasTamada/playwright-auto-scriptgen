import axios from 'axios';

function stripFences(text: string): string {
  if (!text) return text;
  // Remove common leading labels like "Output:", "Result:", etc.
  text = text.replace(/^\s*(Output:|Result:|Code:)\s*/i, '');

  // If entire text is a single fenced block, return its inner content
  const singleFence = text.match(/^\s*```(?:[\w-]+)?\s*([\s\S]*?)\s*```\s*$/);
  if (singleFence) return singleFence[1]?.trim() ?? '';

  // If multiple fenced blocks exist, return the longest one (most likely the code)
  const blocks = [...text.matchAll(/```(?:[\w-]+)?\s*([\s\S]*?)\s*```/g)]
    .map(m => (m[1] ? m[1].trim() : ''))
    .filter(Boolean);
  if (blocks.length > 0) {
    blocks.sort((a, b) => b.length - a.length);
    return blocks[0] ?? '';
  }

  // Remove any leading/trailing backticks and trim
  return text.replace(/^\s*`+/, '').replace(/`+\s*$/, '').trim();
}

export async function generateTestCode(prompt: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY; // or OPENAI_API_KEY
  if (!apiKey) throw new Error('No API key');

  const response = await axios.post(
    'https://api.groq.com/openai/v1/chat/completions', // or openai endpoint
    {
      model: 'llama-3.3-70b-versatile', // fast & good for code
      messages: [
        { role: 'system', content: `You are an expert Playwright TypeScript automation engineer.
Generate clean, typed Playwright test code using @playwright/test.
Use POM pattern if complex.
Include imports, test.describe, test, page.goto, locators (prefer getByRole/getByTestId), expect.
Target site if mentioned, else assume common patterns.
Output ONLY the .ts code, no explanations.

Example:
User: "login to saucedemo.com as standard_user and verify products page"
Output:
import { test, expect } from '@playwright/test';
test('login to saucedemo', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await page.fill('#user-name', 'standard_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');
  await expect(page).toHaveURL(/inventory.html/);
});

Another Example:
User: "login to saucedemo.com as standard_user and add a product to Cart and verify the Cart"
Output:
import { test, expect } from '@playwright/test';
test('login to saucedemo', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await page.fill('#user-name', 'standard_user');
  await page.fill('#password', 'secret_sauce');
  await page.click('#login-button');
  await expect(page).toHaveURL(/inventory.html/);

  await page.click('#item_4_title_link');
  await page.click('#add-to-cart');
  await page.click('a.shopping_cart_link');
  await expect(page.locator('#item_4_title_link')).toBeVisible();
});


` },
        { role: 'user', content: `Write a Playwright test for: ${prompt}` }
      ],
      temperature: 0.2,
      max_tokens: 1500
    },
    { headers: { Authorization: `Bearer ${apiKey}` } }
  );

  const raw = response.data.choices?.[0]?.message?.content ?? '';
const cleaned = stripFences(raw);
return cleaned.trim();
}