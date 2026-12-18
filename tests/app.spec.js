import { _electron as electron, test, expect } from '@playwright/test';

test.describe('GitSpider Application Launch', () => {
  test('should launch the application and display welcome screen', async () => {
    // Launch the Electron application with current folder as the argument
    const electronApp = await electron.launch({
      args: ['.']
    });

    try {
      // Get the first window opened by the Electron app
      const window = await electronApp.firstWindow();

      // Assert the window title
      const title = await window.title();
      expect(title).toBe('GitSpider - Repository Client');

      // Assert that the repository selector container is present
      const selector = window.locator('.repo-selector-container');
      await expect(selector).toBeVisible();

      // Check for the brand header text
      const brandHeader = window.locator('.repo-card h1');
      await expect(brandHeader).toHaveText('GitSpider');

      // Check that the "Open Local Repository" button is visible
      const openBtn = window.locator('#btn-select-dir');
      await expect(openBtn).toBeVisible();
      await expect(openBtn).toContainText('Open Local Repository');

    } finally {
      // Clean up and close the Electron application
      await electronApp.close();
    }
  });
});
