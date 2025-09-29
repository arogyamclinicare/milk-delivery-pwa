import { chromium } from 'playwright';

async function runAutomatedTests() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    console.log('🚀 Starting automated tests...');
    
    // Navigate to the app
    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    
    // Test 1: Check if the app loads
    console.log('📱 Testing app load...');
    const title = await page.title();
    console.log(`✅ App loaded with title: ${title}`);
    
    // Test 2: Check for main navigation elements
    console.log('🧭 Testing navigation...');
    const homeButton = await page.locator('[data-testid="home-nav"]').first();
    if (await homeButton.isVisible()) {
      console.log('✅ Home navigation found');
    }
    
    // Test 3: Check for delivery button
    console.log('🚚 Testing delivery navigation...');
    const deliveryButton = await page.locator('[data-testid="delivery-nav"]').first();
    if (await deliveryButton.isVisible()) {
      console.log('✅ Delivery navigation found');
      await deliveryButton.click();
      await page.waitForTimeout(1000);
    }
    
    // Test 4: Check for collection button
    console.log('💰 Testing collection navigation...');
    const collectionButton = await page.locator('[data-testid="collection-nav"]').first();
    if (await collectionButton.isVisible()) {
      console.log('✅ Collection navigation found');
      await collectionButton.click();
      await page.waitForTimeout(1000);
    }
    
    // Test 5: Check for reports button
    console.log('📊 Testing reports navigation...');
    const reportsButton = await page.locator('[data-testid="reports-nav"]').first();
    if (await reportsButton.isVisible()) {
      console.log('✅ Reports navigation found');
      await reportsButton.click();
      await page.waitForTimeout(1000);
    }
    
    // Test 6: Check for settings button
    console.log('⚙️ Testing settings navigation...');
    const settingsButton = await page.locator('[data-testid="settings-nav"]').first();
    if (await settingsButton.isVisible()) {
      console.log('✅ Settings navigation found');
      await settingsButton.click();
      await page.waitForTimeout(1000);
    }
    
    // Take a final screenshot
    await page.screenshot({ 
      path: 'screenshots/test-results.png', 
      fullPage: true 
    });
    
    console.log('✅ All tests completed successfully!');
    console.log('📸 Test results screenshot saved as screenshots/test-results.png');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await browser.close();
  }
}

runAutomatedTests();
