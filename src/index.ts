import { program } from 'commander';
import dotenv from 'dotenv';
import { generateTestCode } from './llm.js';
import fs from 'fs';
import path from 'path';

dotenv.config();

program
  .name('ai-test-gen')
  .description('AI-powered Playwright test generator')
  .argument('<prompt>', 'Natural language test description')
  .action(async (prompt: string) => {
    console.log(`Generating test for: ${prompt}`);
    // LLM call coming next...
    const code = await generateTestCode(prompt);
    console.log(code);
    const outDir = path.join(process.cwd(), 'tests');
    const outPath = path.join(outDir, 'test.spec'+Date+'.ts');
    try {
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(outPath, code, { encoding: 'utf8' });
      console.log(`Saved generated test to: ${outPath}`);
    } catch (writeErr) {
      console.error('Failed to write generated test file:', writeErr);
      throw writeErr;
    }

    // After generating...
    const { execSync } = await import('child_process');
    try {
    execSync(`npx playwright test --headed`, { stdio: 'inherit' });
    console.log('Test passed! 🎉');
    } catch (e) {
    console.error('Test failed:', e);
    // Optional: take screenshot via Playwright code if you extend
    }
    });

program.parse();