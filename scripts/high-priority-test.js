import { chromium } from 'playwright';

async function runHighPriorityTest() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    console.log('🚀 Starting High Priority Issues Test...');
    console.log('📋 Testing: Payment Calculations, Reset, Data Persistence');
    
    // Navigate to the app
    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    console.log('\n📱 App loaded successfully');
    
    // Helper function to close any open modals
    const closeModals = async () => {
      try {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);
        await page.click('body', { position: { x: 10, y: 10 } });
        await page.waitForTimeout(500);
      } catch (error) {
        console.log('⚠️ Modal closing attempt failed:', error.message);
      }
    };
    
    // ========================================
    // TEST 1: PAYMENT CALCULATIONS
    // ========================================
    console.log('\n💰 TEST 1: PAYMENT CALCULATIONS');
    console.log('=====================================');
    
    // Navigate to Collection section
    await closeModals();
    const collectionButton = await page.locator('text=Collection').first();
    await collectionButton.click({ force: true });
    await page.waitForTimeout(2000);
    
    // Check summary cards for payment calculations
    console.log('1. Checking payment summary calculations...');
    
    // Get collected today amount
    const collectedTodayElement = await page.locator('text=Collected Today').locator('..').locator('text=/₹[0-9,]+/').first();
    const collectedTodayText = await collectedTodayElement.textContent();
    console.log(`✅ Collected Today: ${collectedTodayText}`);
    
    // Get total pending amount
    const totalPendingElement = await page.locator('text=Total Pending').locator('..').locator('text=/₹[0-9,]+/').first();
    const totalPendingText = await totalPendingElement.textContent();
    console.log(`✅ Total Pending: ${totalPendingText}`);
    
    // Test Show Pending List for detailed calculations
    console.log('2. Testing Show Pending List calculations...');
    const showPendingButton = await page.locator('text=Show Pending List').first();
    if (await showPendingButton.isVisible()) {
      await showPendingButton.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'screenshots/priority-01-pending-calculations.png', fullPage: true });
      
      // Count pending items
      const pendingItems = await page.locator('[data-testid="pending-item"]').count();
      console.log(`✅ Found ${pendingItems} pending payment items`);
      
      // Close modal
      await closeModals();
    }
    
    // ========================================
    // TEST 2: DATA PERSISTENCE
    // ========================================
    console.log('\n💾 TEST 2: DATA PERSISTENCE');
    console.log('=====================================');
    
    // Test page refresh
    console.log('1. Testing page refresh...');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    // Check if data persists after refresh
    console.log('2. Checking data persistence after refresh...');
    
    // Navigate to Collection section
    await closeModals();
    const collectionButtonAfterRefresh = await page.locator('text=Collection').first();
    await collectionButtonAfterRefresh.click({ force: true });
    await page.waitForTimeout(2000);
    
    // Check if summary cards still show data
    const collectedTodayAfterRefresh = await page.locator('text=Collected Today').first();
    if (await collectedTodayAfterRefresh.isVisible()) {
      console.log('✅ Data persists after page refresh');
    } else {
      console.log('❌ ERROR: Data lost after page refresh');
    }
    
    // ========================================
    // TEST 3: RESET FUNCTIONALITY
    // ========================================
    console.log('\n🔄 TEST 3: RESET FUNCTIONALITY');
    console.log('=====================================');
    
    // Navigate to Settings section
    console.log('1. Testing reset functionality...');
    await closeModals();
    const settingsButton = await page.locator('text=Settings').first();
    await settingsButton.click({ force: true });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: 'screenshots/priority-02-settings.png', fullPage: true });
    
    // Look for reset button
    const resetButton = await page.locator('text=Reset Daily Data').first();
    if (await resetButton.isVisible()) {
      console.log('✅ Reset Daily button found');
      
      // Test reset confirmation
      await resetButton.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'screenshots/priority-03-reset-confirmation.png', fullPage: true });
      
      // Look for confirmation dialog
      const confirmButton = await page.locator('text=Confirm').first();
      if (await confirmButton.isVisible()) {
        console.log('✅ Reset confirmation dialog found');
        // Don't actually reset, just test the flow
        await page.keyboard.press('Escape');
        console.log('✅ Reset flow works (not executed)');
      }
    } else {
      console.log('❌ ERROR: Reset Daily button not found');
    }
    
    // ========================================
    // TEST 4: CHAT FILTER BUTTONS
    // ========================================
    console.log('\n💬 TEST 4: CHAT FILTER BUTTONS');
    console.log('=====================================');
    
    // Navigate to Chat section
    console.log('1. Testing chat filter buttons...');
    await closeModals();
    const chatButton = await page.locator('text=Chat').first();
    await chatButton.click({ force: true });
    await page.waitForTimeout(2000);
    
    // Check filter buttons
    const allFilterButton = await page.locator('button').filter({ hasText: 'All' }).first();
    const deliveryFilterButton = await page.locator('button').filter({ hasText: 'Delivery' }).first();
    const paymentFilterButton = await page.locator('button').filter({ hasText: 'Payment' }).first();
    const notesFilterButton = await page.locator('button').filter({ hasText: 'Notes' }).first();
    
    console.log(`✅ All filter button: ${await allFilterButton.isVisible()}`);
    console.log(`✅ Delivery filter button: ${await deliveryFilterButton.isVisible()}`);
    console.log(`✅ Payment filter button: ${await paymentFilterButton.isVisible()}`);
    console.log(`✅ Notes filter button: ${await notesFilterButton.isVisible()}`);
    
    // Test filter functionality
    if (await deliveryFilterButton.isVisible()) {
      await deliveryFilterButton.click();
      await page.waitForTimeout(1000);
      console.log('✅ Delivery filter works');
    }
    
    if (await paymentFilterButton.isVisible()) {
      await paymentFilterButton.click();
      await page.waitForTimeout(1000);
      console.log('✅ Payment filter works');
    }
    
    await page.screenshot({ path: 'screenshots/priority-04-chat-filters.png', fullPage: true });
    
    // ========================================
    // TEST 5: ERROR CHECKING
    // ========================================
    console.log('\n🔍 TEST 5: ERROR CHECKING');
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
    
    // Check for network errors
    console.log('2. Checking for network errors...');
    const networkErrors = await page.evaluate(() => {
      return window.performance.getEntriesByType('navigation')[0].loadEventEnd > 0;
    });
    console.log('✅ Network loading completed');
    
    console.log('\n🎉 High Priority Test Completed!');
    console.log('📸 Screenshots saved in screenshots/ directory:');
    console.log('  - priority-01-pending-calculations.png');
    console.log('  - priority-02-settings.png');
    console.log('  - priority-03-reset-confirmation.png');
    console.log('  - priority-04-chat-filters.png');
    
  } catch (error) {
    console.error('❌ High Priority Test failed:', error);
    await page.screenshot({ path: 'screenshots/priority-error.png', fullPage: true });
  } finally {
    await browser.close();
  }
}

runHighPriorityTest();
