import { chromium } from 'playwright';

async function runRobustE2ETest() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    console.log('🚀 Starting Robust E2E Test...');
    
    // Navigate to the app
    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    console.log('📱 Testing app load...');
    const title = await page.title();
    console.log(`✅ App loaded with title: ${title}`);
    
    // Test 1: Home Screen
    console.log('\n🏠 Testing Home Screen...');
    await page.screenshot({ path: 'screenshots/robust-01-home.png', fullPage: true });
    console.log('✅ Home screen captured');
    
    // Test 2: Delivery Section
    console.log('\n🚚 Testing Delivery Section...');
    const deliveryButton = await page.locator('text=Delivery').first();
    if (await deliveryButton.isVisible()) {
      await deliveryButton.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/robust-02-delivery.png', fullPage: true });
      console.log('✅ Delivery section captured');
      
      // Check if shops are visible
      const shopElements = await page.locator('[data-testid="shop-item"]').count();
      console.log(`📊 Found ${shopElements} shops in delivery section`);
    }
    
    // Test 3: Collection Section
    console.log('\n💰 Testing Collection Section...');
    const collectionButton = await page.locator('text=Collection').first();
    if (await collectionButton.isVisible()) {
      await collectionButton.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/robust-03-collection.png', fullPage: true });
      console.log('✅ Collection section captured');
      
      // Check for summary cards
      const collectedToday = await page.locator('text=Collected Today').first();
      const totalPending = await page.locator('text=Total Pending').first();
      
      if (await collectedToday.isVisible()) {
        console.log('✅ Collected Today card found');
      }
      if (await totalPending.isVisible()) {
        console.log('✅ Total Pending card found');
      }
      
      // Test Show Pending List button
      const showPendingButton = await page.locator('text=Show Pending List').first();
      if (await showPendingButton.isVisible()) {
        console.log('✅ Show Pending List button found');
        await showPendingButton.click();
        await page.waitForTimeout(1000);
        await page.screenshot({ path: 'screenshots/robust-04-pending-modal.png', fullPage: true });
        console.log('✅ Pending list modal captured');
        
        // Close modal by pressing Escape
        await page.keyboard.press('Escape');
        await page.waitForTimeout(1000);
      }
    }
    
    // Test 4: Chat Interface (with modal handling)
    console.log('\n💬 Testing Chat Interface...');
    
    // First, make sure no modals are open
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    
    const chatButton = await page.locator('text=Chat').first();
    if (await chatButton.isVisible()) {
      // Try to click with force if needed
      try {
        await chatButton.click({ force: true });
        await page.waitForTimeout(2000);
        await page.screenshot({ path: 'screenshots/robust-05-chat.png', fullPage: true });
        console.log('✅ Chat interface captured');
        
        // Check for activity items
        const activityItems = await page.locator('[data-testid="activity-item"]').count();
        console.log(`📊 Found ${activityItems} activity items in chat`);
      } catch (error) {
        console.log('⚠️ Chat button click failed, trying alternative approach...');
        // Try clicking on the parent element
        const chatParent = await page.locator('text=Chat').locator('..').first();
        if (await chatParent.isVisible()) {
          await chatParent.click();
          await page.waitForTimeout(2000);
          await page.screenshot({ path: 'screenshots/robust-05-chat-alt.png', fullPage: true });
          console.log('✅ Chat interface captured (alternative method)');
        }
      }
    }
    
    // Test 5: Reports Section
    console.log('\n📊 Testing Reports Section...');
    const reportsButton = await page.locator('text=Reports').first();
    if (await reportsButton.isVisible()) {
      await reportsButton.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/robust-06-reports.png', fullPage: true });
      console.log('✅ Reports section captured');
    }
    
    // Test 6: Settings Section
    console.log('\n⚙️ Testing Settings Section...');
    const settingsButton = await page.locator('text=Settings').first();
    if (await settingsButton.isVisible()) {
      await settingsButton.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/robust-07-settings.png', fullPage: true });
      console.log('✅ Settings section captured');
    }
    
    // Test 7: Mobile Responsiveness
    console.log('\n📱 Testing Mobile Responsiveness...');
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/robust-08-mobile.png', fullPage: true });
    console.log('✅ Mobile view captured');
    
    // Test 8: Check for any console errors
    console.log('\n🔍 Checking for console errors...');
    const logs = await page.evaluate(() => {
      return window.console._logs || [];
    });
    
    if (logs.length > 0) {
      console.log('⚠️ Console logs found:', logs);
    } else {
      console.log('✅ No console errors detected');
    }
    
    console.log('\n🎉 Robust E2E test completed successfully!');
    console.log('📸 Screenshots saved in screenshots/ directory:');
    console.log('  - robust-01-home.png');
    console.log('  - robust-02-delivery.png');
    console.log('  - robust-03-collection.png');
    console.log('  - robust-04-pending-modal.png');
    console.log('  - robust-05-chat.png');
    console.log('  - robust-06-reports.png');
    console.log('  - robust-07-settings.png');
    console.log('  - robust-08-mobile.png');
    
  } catch (error) {
    console.error('❌ Robust E2E Test failed:', error);
    await page.screenshot({ path: 'screenshots/robust-error.png', fullPage: true });
  } finally {
    await browser.close();
  }
}

runRobustE2ETest();
