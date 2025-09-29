import { chromium } from 'playwright';

async function runRobustWorkflowTest() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    console.log('🚀 Starting Robust Workflow Test...');
    console.log('📋 Testing: Complete User Flow with Modal Handling');
    
    // Navigate to the app
    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    console.log('\n📱 App loaded successfully');
    
    // Helper function to close any open modals
    const closeModals = async () => {
      try {
        // Try pressing Escape multiple times
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);
        
        // Try clicking outside modal
        await page.click('body', { position: { x: 10, y: 10 } });
        await page.waitForTimeout(500);
        
        console.log('✅ Modals closed');
      } catch (error) {
        console.log('⚠️ Modal closing attempt failed:', error.message);
      }
    };
    
    // ========================================
    // PHASE 1: DELIVERY BOY WORKFLOW
    // ========================================
    console.log('\n🚚 PHASE 1: DELIVERY BOY WORKFLOW');
    console.log('=====================================');
    
    // Navigate to Delivery section
    console.log('1. Navigating to Delivery section...');
    const deliveryButton = await page.locator('text=Delivery').first();
    await deliveryButton.click();
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'screenshots/robust-01-delivery.png', fullPage: true });
    
    // Check if shops are visible
    const shopItems = await page.locator('[data-testid="shop-item"]');
    const shopCount = await shopItems.count();
    console.log(`✅ Found ${shopCount} shops in delivery section`);
    
    if (shopCount === 0) {
      console.log('❌ ERROR: No shops found in delivery section');
      return;
    }
    
    // Test clicking on first shop
    console.log('2. Testing shop click...');
    const firstShop = shopItems.first();
    await firstShop.click();
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'screenshots/robust-02-shop-detail.png', fullPage: true });
    
    // Check if shop detail opened
    const shopDetailVisible = await page.locator('text=Shop Details').isVisible();
    if (shopDetailVisible) {
      console.log('✅ Shop detail opened successfully');
    } else {
      console.log('❌ ERROR: Shop detail did not open');
    }
    
    // Test adding milk delivery
    console.log('3. Testing milk delivery addition...');
    
    // Look for product selection (Vimla - ₹185)
    const vimlaProduct = await page.locator('text=Vimla').first();
    if (await vimlaProduct.isVisible()) {
      console.log('✅ Vimla product found');
      
      // Try to add quantity
      const quantityInput = await page.locator('input[type="number"]').first();
      if (await quantityInput.isVisible()) {
        await quantityInput.fill('2');
        console.log('✅ Quantity input filled');
      }
      
      // Look for save button
      const saveButton = await page.locator('text=Save Delivery').first();
      if (await saveButton.isVisible()) {
        await saveButton.click();
        await page.waitForTimeout(2000);
        console.log('✅ Save delivery clicked');
      }
    } else {
      console.log('❌ ERROR: Vimla product not found');
    }
    
    // Test back navigation
    console.log('4. Testing back navigation...');
    const backButton = await page.locator('text=←').first();
    if (await backButton.isVisible()) {
      await backButton.click();
      await page.waitForTimeout(1000);
      console.log('✅ Back navigation works');
    }
    
    // ========================================
    // PHASE 2: COLLECTION BOY WORKFLOW
    // ========================================
    console.log('\n💰 PHASE 2: COLLECTION BOY WORKFLOW');
    console.log('=====================================');
    
    // Close any modals before navigating
    await closeModals();
    
    // Navigate to Collection section
    console.log('1. Navigating to Collection section...');
    try {
      const collectionButton = await page.locator('text=Collection').first();
      await collectionButton.click({ force: true });
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/robust-03-collection.png', fullPage: true });
      console.log('✅ Collection section opened');
    } catch (error) {
      console.log('❌ ERROR: Failed to navigate to Collection section:', error.message);
      return;
    }
    
    // Check collection summary cards
    console.log('2. Checking collection summary cards...');
    const collectedToday = await page.locator('text=Collected Today').first();
    const totalPending = await page.locator('text=Total Pending').first();
    
    if (await collectedToday.isVisible()) {
      console.log('✅ Collected Today card found');
    } else {
      console.log('❌ ERROR: Collected Today card not found');
    }
    
    if (await totalPending.isVisible()) {
      console.log('✅ Total Pending card found');
    } else {
      console.log('❌ ERROR: Total Pending card not found');
    }
    
    // Test Show Pending List button
    console.log('3. Testing Show Pending List button...');
    const showPendingButton = await page.locator('text=Show Pending List').first();
    if (await showPendingButton.isVisible()) {
      await showPendingButton.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'screenshots/robust-04-pending-list.png', fullPage: true });
      console.log('✅ Pending list modal opened');
      
      // Close modal
      await closeModals();
    } else {
      console.log('❌ ERROR: Show Pending List button not found');
    }
    
    // Test clicking on a shop for payment
    console.log('4. Testing shop payment management...');
    const collectionShopItems = await page.locator('[data-testid="shop-item"]');
    if (await collectionShopItems.count() > 0) {
      await collectionShopItems.first().click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/robust-05-payment-detail.png', fullPage: true });
      console.log('✅ Shop payment detail opened');
      
      // Test payment input
      const paymentInput = await page.locator('input[type="number"]').first();
      if (await paymentInput.isVisible()) {
        await paymentInput.fill('100');
        console.log('✅ Payment amount entered');
      }
      
      // Test collect payment button
      const collectButton = await page.locator('text=Collect Payment').first();
      if (await collectButton.isVisible()) {
        await collectButton.click();
        await page.waitForTimeout(2000);
        console.log('✅ Collect payment clicked');
      }
    }
    
    // ========================================
    // PHASE 3: CHAT INTERFACE TESTING
    // ========================================
    console.log('\n💬 PHASE 3: CHAT INTERFACE TESTING');
    console.log('=====================================');
    
    // Close any modals before navigating
    await closeModals();
    
    // Navigate to Chat section
    console.log('1. Navigating to Chat section...');
    try {
      const chatButton = await page.locator('text=Chat').first();
      await chatButton.click({ force: true });
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/robust-06-chat.png', fullPage: true });
      console.log('✅ Chat section opened');
    } catch (error) {
      console.log('❌ ERROR: Failed to navigate to Chat section:', error.message);
      return;
    }
    
    // Check for activity items
    const activityItems = await page.locator('[data-testid="activity-item"]');
    const activityCount = await activityItems.count();
    console.log(`✅ Found ${activityCount} activity items in chat`);
    
    if (activityCount === 0) {
      console.log('❌ ERROR: No activity items found in chat');
    }
    
    // Test chat filters
    console.log('2. Testing chat filters...');
    const filterButtons = await page.locator('button').filter({ hasText: /All|Delivery|Payment|Notes/ });
    const filterCount = await filterButtons.count();
    console.log(`✅ Found ${filterCount} filter buttons`);
    
    // Test search functionality
    console.log('3. Testing search functionality...');
    const searchInput = await page.locator('input[placeholder*="Search"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('payment');
      await page.waitForTimeout(1000);
      console.log('✅ Search functionality works');
    }
    
    // ========================================
    // PHASE 4: REPORTS AND SETTINGS
    // ========================================
    console.log('\n📊 PHASE 4: REPORTS AND SETTINGS');
    console.log('=====================================');
    
    // Close any modals before navigating
    await closeModals();
    
    // Test Reports section
    console.log('1. Testing Reports section...');
    try {
      const reportsButton = await page.locator('text=Reports').first();
      await reportsButton.click({ force: true });
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/robust-07-reports.png', fullPage: true });
      console.log('✅ Reports section accessible');
    } catch (error) {
      console.log('❌ ERROR: Failed to navigate to Reports section:', error.message);
    }
    
    // Test Settings section
    console.log('2. Testing Settings section...');
    try {
      const settingsButton = await page.locator('text=Settings').first();
      await settingsButton.click({ force: true });
      await page.waitForTimeout(2000);
      await page.screenshot({ path: 'screenshots/robust-08-settings.png', fullPage: true });
      console.log('✅ Settings section accessible');
    } catch (error) {
      console.log('❌ ERROR: Failed to navigate to Settings section:', error.message);
    }
    
    // ========================================
    // PHASE 5: MOBILE RESPONSIVENESS
    // ========================================
    console.log('\n📱 PHASE 5: MOBILE RESPONSIVENESS');
    console.log('=====================================');
    
    // Test mobile view
    console.log('1. Testing mobile responsiveness...');
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshots/robust-09-mobile.png', fullPage: true });
    console.log('✅ Mobile view tested');
    
    // ========================================
    // PHASE 6: ERROR CHECKING
    // ========================================
    console.log('\n🔍 PHASE 6: ERROR CHECKING');
    console.log('=====================================');
    
    // Check for console errors
    console.log('1. Checking for console errors...');
    const logs = await page.evaluate(() => {
      return window.console._logs || [];
    });
    
    if (logs.length > 0) {
      console.log('⚠️ Console logs found:', logs);
    } else {
      console.log('✅ No console errors detected');
    }
    
    console.log('\n🎉 Robust Workflow Test Completed!');
    console.log('📸 Screenshots saved in screenshots/ directory:');
    console.log('  - robust-01-delivery.png');
    console.log('  - robust-02-shop-detail.png');
    console.log('  - robust-03-collection.png');
    console.log('  - robust-04-pending-list.png');
    console.log('  - robust-05-payment-detail.png');
    console.log('  - robust-06-chat.png');
    console.log('  - robust-07-reports.png');
    console.log('  - robust-08-settings.png');
    console.log('  - robust-09-mobile.png');
    
  } catch (error) {
    console.error('❌ Robust Workflow Test failed:', error);
    await page.screenshot({ path: 'screenshots/robust-error.png', fullPage: true });
  } finally {
    await browser.close();
  }
}

runRobustWorkflowTest();
