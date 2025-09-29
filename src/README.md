# BrainGrid Milk - Mobile PWA for Milk Distribution Routes

A mobile-first Progressive Web Application designed for ultra-fast delivery entry, payments, and shareable receipts during morning milk distribution routes with one-handed, on-the-go use.

## Features

- **Route Overview**: Manage 20+ shops with delivery tracking
- **Product Management**: 6 fixed products with customizable pricing
- **Payment Collection**: Fast payment entry with automatic calculations
- **Receipt Sharing**: Generate and share receipts via WhatsApp
- **Daily Reset**: Automatic daily refresh for delivery routes
- **Responsive Design**: Mobile-first with touch-friendly interface
- **Offline Ready**: PWA capabilities for reliable operation

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS v4 with custom design system
- **UI Components**: Shadcn/ui components
- **Icons**: Lucide React
- **Notifications**: Sonner (toast notifications)
- **Build Tool**: Vite
- **Backend Ready**: Supabase integration ready

## Prerequisites

- Node.js 18+ 
- npm or yarn package manager
- Modern web browser with PWA support

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd braingrid-milk
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Copy the environment example file:
   ```bash
   cp .env.example .env
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`

5. **Build for production**
   ```bash
   npm run build
   ```

6. **Preview production build**
   ```bash
   npm run preview
   ```

## Project Structure

```
braingrid-milk/
├── components/           # React components
│   ├── ui/              # Shadcn/ui components
│   ├── Header.tsx       # App header with navigation
│   ├── HomeScreen.tsx   # Main dashboard
│   ├── SettingsView.tsx # Settings management
│   └── ...              # Other feature components
├── data/                # Mock data and types
├── styles/              # Global CSS and design tokens
├── utils/               # Utility functions
├── public/              # Static assets
└── App.tsx              # Main application component
```

## Dependencies

### Core Dependencies
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "typescript": "^5.0.0",
  "vite": "^5.0.0"
}
```

### UI & Styling
```json
{
  "tailwindcss": "^4.0.0",
  "lucide-react": "latest",
  "sonner": "^2.0.3"
}
```

### Utility Libraries
```json
{
  "react-hook-form": "^7.55.0",
  "@types/react": "^18.2.0",
  "@types/react-dom": "^18.2.0"
}
```

## Configuration Files

- **`vite.config.ts`** - Vite build configuration
- **`tsconfig.json`** - TypeScript configuration
- **`tailwind.config.js`** - Tailwind CSS configuration
- **`package.json`** - Project dependencies and scripts

## Design System

### Colors
- **Primary**: Purple palette (#5e69ee)
- **Secondary**: Light gray (#F5F5FA)
- **Accent**: Blue (#39AFEA)
- **Semantic**: Success, warning, destructive colors

### Typography
- **Font**: Inter font family
- **Scale**: 12px (helper) to 20px (headings)
- **Weights**: 400 (normal) to 700 (bold)

### Spacing
- **Grid**: 4pt spacing system
- **Touch Targets**: Minimum 44px for mobile accessibility

## Supabase Integration (Production)

This app is designed to work with Supabase for production deployment:

### 1. Setup Supabase Project
1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Get your project URL and anon key

### 2. Environment Variables
Add to your `.env` file:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Schema
The app expects these main tables:
- `shops` - Shop information and route data
- `products` - Product catalog with pricing
- `deliveries` - Delivery records
- `payments` - Payment transactions
- `notes` - Shop-specific notes

### 4. Install Supabase Client
```bash
npm install @supabase/supabase-js
```

## PWA Features

The app includes PWA capabilities:
- **Offline Support**: Service worker for caching
- **Install Prompt**: Add to home screen
- **App Icons**: Multiple sizes for different devices
- **Manifest**: Complete PWA manifest

## Mobile Optimization

- **Touch-friendly**: 44px minimum touch targets
- **Fast Performance**: Optimized bundle size
- **Safe Areas**: iOS notch support
- **Orientation**: Portrait-first design
- **Gestures**: Swipe and touch optimized

## Development Scripts

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run type-check   # TypeScript checking
```

## Deployment

### Vercel (Recommended)
1. Connect your repository to Vercel
2. Add environment variables
3. Deploy automatically on push

### Netlify
1. Build command: `npm run build`
2. Publish directory: `dist`
3. Add environment variables

### Manual Deployment
1. Run `npm run build`
2. Upload `dist` folder to your hosting provider
3. Configure environment variables

## Browser Support

- **Chrome**: 90+
- **Safari**: 14+
- **Firefox**: 88+
- **Edge**: 90+
- **Mobile**: iOS 14+, Android 10+

## Performance

- **Bundle Size**: Optimized for mobile
- **Loading**: Progressive loading
- **Caching**: Aggressive caching strategy
- **Images**: Optimized with fallbacks

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

## Changelog

### v1.0.0
- Initial release
- Basic delivery and payment tracking
- PWA support
- Mobile-optimized interface
- Supabase integration ready