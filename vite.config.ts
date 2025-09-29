import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [
    react()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  css: {
    postcss: './postcss.config.js',
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Vendor chunks
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom')) {
              return 'react-vendor';
            }
            if (id.includes('lucide-react') || id.includes('sonner')) {
              return 'ui-vendor';
            }
            if (id.includes('@supabase')) {
              return 'supabase-vendor';
            }
            if (id.includes('node_modules')) {
              return 'vendor';
            }
          }
          
          // App chunks
          if (id.includes('/src/components/')) {
            if (id.includes('ShopDetail') || id.includes('DeliveryTab') || id.includes('PaymentTab') || id.includes('NotesTab') || id.includes('HistoryTab')) {
              return 'shop-components';
            }
            if (id.includes('WhatsAppDialog') || id.includes('PendingNotesDialog') || id.includes('DailyReports')) {
              return 'dialog-components';
            }
            return 'components';
          }
          
          if (id.includes('/src/utils/')) {
            return 'utils';
          }
          
          return undefined;
        }
      }
    },
    chunkSizeWarningLimit: 1000
  },
  server: {
    port: 5173,
    open: true,
    host: '0.0.0.0',
    strictPort: false,
    hmr: {
      clientPort: 5173
    },
    cors: true,
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      'd4ad223e62b2.ngrok-free.app',
      '17b39095c47c.ngrok-free.app',
      '.ngrok-free.app',
      '.ngrok.io'
    ]
  },
  preview: {
    port: 4173,
    open: true
  }
}); 