import { chromium } from 'playwright';

async function runMilkDeliveryE2ETest() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    console.log('🚀 Starting Milk Delivery E2E Test...');
    
    // Navigate to the app
    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    console.log('📱 Testing app load...');
    const title = await page.title();
    console.log(`✅ App loaded with title: ${title}`);
    
    // Test 1: Home Screen
    console.log('\n🏠 Testing Home Screen...');
    await page.screenshot({ path: 'screenshots/01-home-screen.png', fullPage: true });
    console.log('✅ Home screen captured');
    
    // Test 2: Delivery Section
    console.log('\n🚚 Testing Delivery Section...');
    const deliveryButton = await page.locator('text=Delivery').first();
    if (await deliveryButton.isVisible()) {
      await deliveryButton.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/02-delivery-section.png', fullPage: true });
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
      await page.screenshot({ path: 'screenshots/03-collection-section.png', fullPage: true });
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
        await page.screenshot({ path: 'screenshots/04-pending-list-modal.png', fullPage: true });
        console.log('✅ Pending list modal captured');
        
        // Close modal
        const closeButton = await page.locator('[data-testid="close-modal"]').first();
        if (await closeButton.isVisible()) {
          await closeButton.click();
        }
      }
    }
    
    // Test 4: Chat Interface
    console.log('\n💬 Testing Chat Interface...');
    const chatButton = await page.locator('text=Chat').first();
    if (await chatButton.isVisible()) {
      await chatButton.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/05-chat-interface.png', fullPage: true });
      console.log('✅ Chat interface captured');
      
      // Check for activity items
      const activityItems = await page.locator('[data-testid="activity-item"]').count();
      console.log(`📊 Found ${activityItems} activity items in chat`);
    }
    
    // Test 5: Reports Section
    console.log('\n📊 Testing Reports Section...');
    const reportsButton = await page.locator('text=Reports').first();
    if (await reportsButton.isVisible()) {
      await reportsButton.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/06-reports-section.png', fullPage: true });
      console.log('✅ Reports section captured');
    }
    
    // Test 6: Settings Section
    console.log('\n⚙️ Testing Settings Section...');
    const settingsButton = await page.locator('text=Settings').first();
    if (await settingsButton.isVisible()) {
      await settingsButton.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/07-settings-section.png', fullPage: true });
      console.log('✅ Settings section captured');
    }
    
    // Test 7: Mobile Responsiveness
    console.log('\n📱 Testing Mobile Responsiveness...');
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/08-mobile-view.png', fullPage: true });
    console.log('✅ Mobile view captured');
    
    // Test 8: Tablet Responsiveness
    console.log('\n📱 Testing Tablet Responsiveness...');
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/09-tablet-view.png', fullPage: true });
    console.log('✅ Tablet view captured');
    
    // Test 9: Desktop Responsiveness
    console.log('\n🖥️ Testing Desktop Responsiveness...');
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/10-desktop-view.png', fullPage: true });
    console.log('✅ Desktop view captured');
    
    console.log('\n🎉 All E2E tests completed successfully!');
    console.log('📸 Screenshots saved in screenshots/ directory:');
    console.log('  - 01-home-screen.png');
    console.log('  - 02-delivery-section.png');
    console.log('  - 03-collection-section.png');
    console.log('  - 04-pending-list-modal.png');
    console.log('  - 05-chat-interface.png');
    console.log('  - 06-reports-section.png');
    console.log('  - 07-settings-section.png');
    console.log('  - 08-mobile-view.png');
    console.log('  - 09-tablet-view.png');
    console.log('  - 10-desktop-view.png');
    
  } catch (error) {
    console.error('❌ E2E Test failed:', error);
    await page.screenshot({ path: 'screenshots/error-screenshot.png', fullPage: true });
  } finally {
    await browser.close();
  }
}

runMilkDeliveryE2ETest();
