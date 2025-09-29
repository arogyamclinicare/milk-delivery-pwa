# BrainGrid Milk - Production Deployment Guide

## Quick Start for Local Development

```bash
# Clone and setup
git clone <repository-url>
cd braingrid-milk
npm install
cp .env.example .env

# Start development
npm run dev
```

## Production Deployment Options

### 1. Vercel (Recommended - Zero Config)

1. **Deploy with Vercel CLI**
   ```bash
   npm install -g vercel
   vercel
   ```

2. **Or connect GitHub repository**
   - Push code to GitHub
   - Import project at [vercel.com](https://vercel.com)
   - Environment variables will be automatically detected

3. **Environment Variables**
   Add these in Vercel dashboard:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_key
   ```

### 2. Netlify

1. **Build settings**
   - Build command: `npm run build`
   - Publish directory: `dist`

2. **Deploy**
   ```bash
   npm run build
   # Upload dist folder or connect Git repository
   ```

### 3. Manual/VPS Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Upload dist folder to your server**
   ```bash
   scp -r dist/* user@server:/var/www/braingrid-milk/
   ```

3. **Nginx configuration**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       root /var/www/braingrid-milk;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }

       # PWA Cache headers
       location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
           expires 1y;
           add_header Cache-Control "public, immutable";
       }
   }
   ```

## Supabase Backend Setup

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Note your project URL and anon key

### 2. Database Schema
Run this SQL in Supabase SQL editor:

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Shops table
create table public.shops (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  today_delivered numeric default 0,
  pending numeric default 0,
  route_order integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Products table
create table public.products (
  id text primary key,
  name text not null,
  price numeric not null,
  active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Deliveries table
create table public.deliveries (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references public.shops(id) on delete cascade,
  date date not null,
  items jsonb not null,
  total numeric not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Payments table
create table public.payments (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references public.shops(id) on delete cascade,
  date date not null,
  amount numeric not null,
  type text default 'paid',
  due_date date,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Notes table
create table public.notes (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references public.shops(id) on delete cascade,
  text text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies (Row Level Security)
alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.deliveries enable row level security;
alter table public.payments enable row level security;
alter table public.notes enable row level security;

-- Allow read/write for all authenticated users (adjust as needed)
create policy "Allow all operations for authenticated users" on public.shops for all using (true);
create policy "Allow all operations for authenticated users" on public.products for all using (true);
create policy "Allow all operations for authenticated users" on public.deliveries for all using (true);
create policy "Allow all operations for authenticated users" on public.payments for all using (true);
create policy "Allow all operations for authenticated users" on public.notes for all using (true);

-- Insert default products
insert into public.products (id, name, price) values
  ('smart', 'Smart', 26.00),
  ('tone', 'Tone milk 180ml', 10.50),
  ('dtm', 'DTM 180ml', 9.00),
  ('vikas-gold', 'Vikas Gold', 35.50),
  ('dahi', 'Dahi 180ml', 18.00),
  ('vikas-tak', 'Vikas Tak', 15.00);
```

### 3. Install Supabase Client

```bash
npm install @supabase/supabase-js
```

### 4. Environment Variables
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Performance Optimizations

### 1. Bundle Analysis
```bash
npm run build
npx vite-bundle-analyzer
```

### 2. PWA Optimization
- Service worker caches assets automatically
- Offline functionality included
- App shell architecture implemented

### 3. Mobile Performance
- Images optimized with WebP fallbacks
- Touch targets minimum 44px
- Reduced bundle size with code splitting

## Security Considerations

### 1. Environment Variables
- Never commit `.env` files
- Use different keys for staging/production
- Rotate keys regularly

### 2. Supabase Security
- Enable RLS policies
- Use appropriate user roles
- Monitor usage and logs

### 3. PWA Security
- HTTPS required for PWA features
- Secure service worker implementation
- Content Security Policy headers

## Monitoring & Analytics

### 1. Error Tracking
```bash
# Add Sentry for error tracking
npm install @sentry/react @sentry/vite-plugin
```

### 2. Performance Monitoring
- Lighthouse audits
- Core Web Vitals
- Real User Monitoring

### 3. Usage Analytics
```bash
# Add Google Analytics
npm install gtag
```

## Troubleshooting

### Common Issues

1. **PWA not installing**
   - Check HTTPS is enabled
   - Verify manifest.json is accessible
   - Check service worker registration

2. **Build errors**
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check TypeScript errors: `npm run type-check`
   - Verify all imports are correct

3. **Mobile issues**
   - Test on actual devices
   - Check viewport meta tag
   - Verify touch targets are large enough

### Build Optimization
```bash
# Clean build
rm -rf dist node_modules
npm install
npm run build

# Analyze bundle
npm run preview
```

## Maintenance

### Regular Tasks
1. Update dependencies monthly
2. Monitor Supabase usage
3. Check PWA functionality
4. Performance audits
5. Security updates

### Backup Strategy
1. Export Supabase data regularly
2. Version control all configuration
3. Document deployment process
4. Test disaster recovery

## Support

For issues:
1. Check this deployment guide
2. Review error logs
3. Test in development first
4. Create minimal reproduction case