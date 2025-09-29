# BrainGrid Milk - Development Guide

## Development Environment Setup

### Prerequisites
- Node.js 18+ (LTS recommended)
- npm 9+ or yarn 1.22+
- Git
- VS Code (recommended) with extensions:
  - TypeScript
  - Tailwind CSS IntelliSense
  - ES7+ React/Redux/React-Native snippets
  - Prettier
  - ESLint

### Quick Start
```bash
# Clone repository
git clone <repository-url>
cd braingrid-milk

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

## Project Structure

```
braingrid-milk/
├── components/           # React components
│   ├── ui/              # Reusable UI components (shadcn)
│   ├── Header.tsx       # App header with navigation
│   ├── HomeScreen.tsx   # Main dashboard
│   ├── SettingsView.tsx # Settings and management
│   ├── ShopDetail.tsx   # Individual shop interface
│   └── ...              # Other feature components
├── data/                # Mock data and constants
│   └── mockData.ts      # Sample shops and products
├── styles/              # CSS and design system
│   └── globals.css      # Tailwind config + custom styles
├── utils/               # Utility functions
│   ├── formatters.ts    # Currency and date formatting
│   ├── dateUtils.ts     # Date manipulation helpers
│   ├── supabase.ts      # Database integration
│   └── receiptTemplates.ts # WhatsApp receipt generation
├── public/              # Static assets
│   ├── manifest.json    # PWA manifest
│   └── icons/           # App icons
└── App.tsx              # Main application component
```

## Architecture Overview

### Component Hierarchy
```
App.tsx
├── Header
├── Main Content Views
│   ├── HomeScreen
│   ├── DeliveryListView
│   ├── CollectionView
│   ├── ReportsView
│   ├── SettingsView
│   ├── ShopsDrawer
│   └── ShopDetail
│       ├── DeliveryTab
│       ├── PaymentTab
│       ├── NotesTab
│       └── HistoryTab
├── Modals
│   ├── SharePrompt
│   └── QuickReports
└── BottomNavigation
```

### State Management
- React hooks for local state
- Prop drilling for shared state
- LocalStorage for persistence
- Context API for theme/settings (if needed)

### Data Flow
1. **Mock Data** → Initial demo content
2. **Local State** → React useState/useEffect
3. **Persistence** → LocalStorage for user preferences
4. **Backend** → Supabase integration ready

## Development Workflow

### 1. Running the Application
```bash
# Development server (Hot reload)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Type checking
npm run type-check

# Linting
npm run lint
```

### 2. Making Changes

**Component Development:**
```bash
# Create new component
touch components/NewComponent.tsx

# Import in parent component
import { NewComponent } from './components/NewComponent';
```

**Styling:**
- Use Tailwind classes for styling
- Follow 4pt spacing grid (`space-1` = 4px)
- Touch-friendly targets (min 44px)
- Mobile-first responsive design

**Adding Features:**
1. Plan the component structure
2. Create types in App.tsx
3. Implement UI components
4. Add state management
5. Test on mobile devices

### 3. Code Standards

**TypeScript:**
```typescript
// Use proper types
interface ComponentProps {
  data: DataType[];
  onAction: (id: string) => void;
}

// Export component with proper types
export function Component({ data, onAction }: ComponentProps) {
  // Implementation
}
```

**React Patterns:**
```tsx
// Use functional components with hooks
const [state, setState] = useState<Type>(initialValue);

// Memoize expensive calculations
const computedValue = useMemo(() => {
  return expensiveCalculation(data);
}, [data]);

// Handle side effects
useEffect(() => {
  // Effect logic
  return () => {
    // Cleanup
  };
}, [dependencies]);
```

**CSS/Tailwind:**
```css
/* Follow BEM-like classes when needed */
.component-name {
  /* Custom styles */
}

/* Use Tailwind utilities primarily */
<div className="flex items-center justify-between p-4 bg-card">
```

## Testing Strategy

### Manual Testing Checklist
- [ ] Mobile responsiveness (375px - 768px)
- [ ] Touch interactions work smoothly
- [ ] PWA installation works
- [ ] Offline functionality
- [ ] Data persistence
- [ ] Performance on slow devices

### Browser Testing
- Chrome/Edge (latest)
- Safari (iOS 14+)
- Firefox (latest)
- Mobile browsers

### Device Testing
- iPhone (Safari)
- Android (Chrome)
- Various screen sizes
- Different network conditions

## Debugging

### Common Issues

**Build Errors:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Check TypeScript errors
npm run type-check

# Check for unused imports
npm run lint
```

**Runtime Errors:**
- Check browser console
- Verify import paths
- Check prop types
- Validate API responses

**Performance Issues:**
- Use React DevTools Profiler
- Check bundle size with `npm run build`
- Monitor network requests
- Test on slower devices

### Development Tools

**Browser Extensions:**
- React Developer Tools
- Lighthouse (performance audits)
- PWA auditing tools

**VS Code Setup:**
```json
// .vscode/settings.json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

## Contributing Guidelines

### Code Review Checklist
- [ ] TypeScript types are correct
- [ ] Mobile-first responsive design
- [ ] Touch targets are ≥44px
- [ ] No console errors
- [ ] Follows existing patterns
- [ ] Performance considerations
- [ ] Accessibility basics

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/new-feature
```

### Commit Message Format
```
type(scope): description

Examples:
feat(shop): add shop editing functionality
fix(payment): resolve calculation error
style(ui): improve mobile spacing
docs(readme): update installation guide
```

## Performance Optimization

### Bundle Size
- Use dynamic imports for heavy components
- Optimize images and assets
- Remove unused dependencies
- Monitor build output

### Runtime Performance
- Memoize expensive calculations
- Optimize re-renders with React.memo
- Use efficient data structures
- Implement virtual scrolling for long lists

### Mobile Optimization
- Optimize for touch interactions
- Minimize layout shifts
- Use appropriate input types
- Test on actual devices

## Deployment Preparation

### Production Checklist
- [ ] Environment variables configured
- [ ] Error boundaries implemented
- [ ] Performance optimized
- [ ] PWA features working
- [ ] Security considerations addressed
- [ ] Analytics integrated (if needed)

### Build Optimization
```bash
# Analyze bundle
npm run build
npx vite-bundle-analyzer

# Test production build locally
npm run preview
```

## Troubleshooting Common Issues

### TypeScript Errors
- Check import/export statements
- Verify type definitions
- Use `any` sparingly for debugging

### Mobile Issues
- Test on actual devices
- Check viewport meta tag
- Verify touch event handling

### PWA Problems
- Ensure HTTPS in production
- Check service worker registration
- Verify manifest.json validity

## Resources

### Documentation
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Vite Guide](https://vitejs.dev/guide/)

### Tools
- [React DevTools](https://react.dev/learn/react-developer-tools)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [PWA Builder](https://www.pwabuilder.com)

### Community
- React community Discord
- Stack Overflow
- GitHub Issues