import { chromium } from 'playwright';

async function runPerformanceTest() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    console.log('⚡ Starting performance test...');
    
    // Start performance monitoring
    await page.coverage.startJSCoverage();
    await page.coverage.startCSSCoverage();
    
    const startTime = Date.now();
    
    // Navigate to the app
    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });
    
    const loadTime = Date.now() - startTime;
    console.log(`⏱️ Page load time: ${loadTime}ms`);
    
    // Get performance metrics
    const metrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      return {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
        firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime || 0,
        firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0
      };
    });
    
    console.log('📊 Performance Metrics:');
    console.log(`  - DOM Content Loaded: ${metrics.domContentLoaded.toFixed(2)}ms`);
    console.log(`  - Load Complete: ${metrics.loadComplete.toFixed(2)}ms`);
    console.log(`  - First Paint: ${metrics.firstPaint.toFixed(2)}ms`);
    console.log(`  - First Contentful Paint: ${metrics.firstContentfulPaint.toFixed(2)}ms`);
    
    // Get coverage data
    const jsCoverage = await page.coverage.stopJSCoverage();
    const cssCoverage = await page.coverage.stopCSSCoverage();
    
    const totalJSLines = jsCoverage.reduce((total, entry) => total + entry.text.split('\n').length, 0);
    const usedJSLines = jsCoverage.reduce((total, entry) => {
      return total + entry.ranges.reduce((sum, range) => sum + (range.end - range.start), 0);
    }, 0);
    
    const jsCoveragePercent = (usedJSLines / totalJSLines) * 100;
    console.log(`📈 JavaScript Coverage: ${jsCoveragePercent.toFixed(2)}%`);
    
    // Test page responsiveness
    console.log('📱 Testing mobile responsiveness...');
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE size
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/mobile-view.png' });
    
    await page.setViewportSize({ width: 768, height: 1024 }); // iPad size
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/tablet-view.png' });
    
    await page.setViewportSize({ width: 1920, height: 1080 }); // Desktop size
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/desktop-view.png' });
    
    console.log('✅ Performance test completed!');
    console.log('📸 Responsive screenshots saved in screenshots/ folder');
    
  } catch (error) {
    console.error('❌ Performance test failed:', error);
  } finally {
    await browser.close();
  }
}

runPerformanceTest();
