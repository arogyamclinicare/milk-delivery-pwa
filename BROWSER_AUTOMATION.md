# Browser Automation Guide

This guide explains how to use browser automation commands for your Braingrid Milk PWA project.

## Prerequisites

Make sure your development server is running:
```bash
npm run dev
```

Your app should be accessible at `http://localhost:5174`

## Available Commands

### 1. Take Screenshots
```bash
npm run screenshot
```
- Takes a full-page screenshot of your app
- Saves to `screenshots/app-screenshot.png`
- Useful for documentation and visual testing

### 2. Run Automated Tests
```bash
npm run test:automation
```
- Tests basic navigation functionality
- Checks if main UI elements are present
- Tests navigation between different sections
- Saves test results screenshot to `screenshots/test-results.png`

### 3. Performance Testing
```bash
npm run test:performance
```
- Measures page load times
- Tests JavaScript and CSS coverage
- Tests responsive design on different screen sizes
- Saves responsive screenshots:
  - `screenshots/mobile-view.png` (375x667)
  - `screenshots/tablet-view.png` (768x1024)
  - `screenshots/desktop-view.png` (1920x1080)

### 4. Run All Tests
```bash
npm run test:all
```
- Runs all automation tests in sequence
- Screenshot → Automation Tests → Performance Tests

## Usage Examples

### Quick Visual Check
```bash
# Start your dev server
npm run dev

# In another terminal, take a screenshot
npm run screenshot
```

### Full Testing Suite
```bash
# Run all tests
npm run test:all
```

### Performance Analysis
```bash
# Test performance and responsiveness
npm run test:performance
```

## Output Files

All screenshots and test results are saved in the `screenshots/` directory:

- `app-screenshot.png` - Main app screenshot
- `test-results.png` - Automated test results
- `mobile-view.png` - Mobile responsive view
- `tablet-view.png` - Tablet responsive view
- `desktop-view.png` - Desktop responsive view

## Customization

### Modifying Screenshot Settings
Edit `scripts/screenshot.js` to:
- Change screenshot path
- Modify wait times
- Add different viewport sizes
- Take screenshots of specific pages

### Adding Custom Tests
Edit `scripts/test-automation.js` to:
- Add new test cases
- Test specific functionality
- Add data-testid attributes to your components for better testing

### Performance Tuning
Edit `scripts/performance-test.js` to:
- Add custom performance metrics
- Test specific user flows
- Add accessibility testing

## Troubleshooting

### Port Issues
If your app runs on a different port, update the URLs in the script files:
- Change `http://localhost:5174` to your actual port

### Browser Issues
If you encounter browser issues:
```bash
# Reinstall Playwright browsers
npx playwright install
```

### Permission Issues
Make sure the `screenshots/` directory has write permissions.

## Integration with CI/CD

You can integrate these commands into your deployment pipeline:

```bash
# In your CI/CD pipeline
npm run build
npm run test:all
```

## Advanced Usage

### Headless Mode
To run tests without opening browser windows, modify the scripts:
```javascript
const browser = await chromium.launch({ headless: true });
```

### Custom Viewports
Add custom viewport testing:
```javascript
await page.setViewportSize({ width: 1440, height: 900 });
```

### Multiple Browser Testing
Test on different browsers by modifying the import:
```javascript
import { firefox, webkit } from 'playwright';
```
