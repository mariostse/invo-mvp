#!/usr/bin/env node

/**
 * Test script to verify PDF generation works in Docker container
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function testPdfGeneration() {
    console.log('🧪 Testing PDF generation in Docker container...');
    
    let browser = null;
    try {
        // Test HTML content
        const testHtml = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>PDF Test</title>
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    margin: 40px; 
                    color: #333;
                }
                .header { 
                    background: #007bff; 
                    color: white; 
                    padding: 20px; 
                    text-align: center;
                    border-radius: 8px;
                }
                .content { 
                    margin: 20px 0; 
                    line-height: 1.6;
                }
                .footer { 
                    margin-top: 40px; 
                    text-align: center; 
                    color: #666;
                    border-top: 1px solid #eee;
                    padding-top: 20px;
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>PDF Generation Test</h1>
                <p>Testing Playwright PDF generation in Docker</p>
            </div>
            <div class="content">
                <h2>Test Results</h2>
                <ul>
                    <li>✅ Node.js is working</li>
                    <li>✅ Playwright is installed</li>
                    <li>✅ Chromium browser is available</li>
                    <li>✅ PDF generation is functional</li>
                </ul>
                <p>This PDF was generated successfully using Playwright in a Docker container.</p>
            </div>
            <div class="footer">
                <p>Generated on: ${new Date().toLocaleString()}</p>
            </div>
        </body>
        </html>
        `;

        // Launch browser
        console.log('🚀 Launching browser...');
        browser = await chromium.launch({
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-accelerated-2d-canvas',
                '--no-first-run',
                '--no-zygote',
                '--disable-gpu',
                '--disable-web-security',
                '--disable-features=VizDisplayCompositor'
            ]
        });

        console.log('📄 Creating new page...');
        const context = await browser.newContext({
            viewport: { width: 1200, height: 800 },
            deviceScaleFactor: 2
        });
        
        const page = await context.newPage();
        
        // Set content
        console.log('📝 Setting HTML content...');
        await page.setContent(testHtml, { 
            waitUntil: 'networkidle',
            timeout: 30000
        });
        
        // Wait for fonts to load
        console.log('⏳ Waiting for fonts to load...');
        await page.evaluate(() => {
            return new Promise((resolve) => {
                if (document.fonts && document.fonts.ready) {
                    document.fonts.ready.then(resolve);
                } else {
                    setTimeout(resolve, 2000);
                }
            });
        });
        
        // Generate PDF
        console.log('📄 Generating PDF...');
        const pdf = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '10mm',
                right: '10mm',
                bottom: '10mm',
                left: '10mm'
            },
            displayHeaderFooter: false,
            preferCSSPageSize: true,
            scale: 1.0,
            timeout: 30000
        });
        
        // Save PDF
        const outputPath = '/tmp/test-pdf-generation.pdf';
        fs.writeFileSync(outputPath, pdf);
        
        console.log('✅ PDF generated successfully!');
        console.log(`📁 Output: ${outputPath}`);
        console.log(`📊 Size: ${(pdf.length / 1024).toFixed(2)} KB`);
        
        // Verify file exists
        if (fs.existsSync(outputPath)) {
            const stats = fs.statSync(outputPath);
            console.log(`✅ File verified: ${stats.size} bytes`);
            return true;
        } else {
            console.log('❌ PDF file was not created');
            return false;
        }
        
    } catch (error) {
        console.error('❌ PDF generation failed:', error.message);
        console.error('Stack trace:', error.stack);
        return false;
    } finally {
        if (browser) {
            console.log('🔒 Closing browser...');
            await browser.close();
        }
    }
}

// Run the test
testPdfGeneration()
    .then(success => {
        if (success) {
            console.log('\n🎉 PDF generation test PASSED!');
            process.exit(0);
        } else {
            console.log('\n💥 PDF generation test FAILED!');
            process.exit(1);
        }
    })
    .catch(error => {
        console.error('\n💥 Test script error:', error);
        process.exit(1);
    });
