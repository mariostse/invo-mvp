const puppeteer = require('puppeteer');

(async () => {
  try {
    console.log('Launching browser...');
    const browser = await puppeteer.launch({
      headless: true,
      executablePath: '/root/.cache/puppeteer/chrome/linux-140.0.7339.82/chrome-linux64/chrome',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    console.log('Browser launched successfully');
    const page = await browser.newPage();
    console.log('Page created');
    await page.goto('http://172.19.0.3:80/api/pdf-preview/modern', { timeout: 10000 });
    console.log('Page loaded successfully');
    await browser.close();
    console.log('Test completed successfully');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
