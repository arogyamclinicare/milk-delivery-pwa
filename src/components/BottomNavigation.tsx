// import React from 'react';
import { Home, Truck, Coins, BarChart3, Settings, MessageCircle } from 'lucide-react';

interface BottomNavigationProps {
  currentView: 'home' | 'delivery' | 'collection' | 'reports' | 'settings' | 'shops' | 'shop-detail' | 'chat';
  onNavigate: (view: 'home' | 'delivery' | 'collection' | 'reports' | 'settings' | 'shops' | 'shop-detail' | 'chat') => void;
}

export function BottomNavigation({ currentView, onNavigate }: BottomNavigationProps) {
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'delivery', icon: Truck, label: 'Delivery' },
    { id: 'collection', icon: Coins, label: 'Collection' },
    { id: 'chat', icon: MessageCircle, label: 'Chat' },
    { id: 'reports', icon: BarChart3, label: 'Reports' },
    { id: 'settings', icon: Settings, label: 'Settings' }
  ] as const;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border max-w-sm mx-auto safe-area-bottom shadow-lg">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map(({ id, icon: Icon, label }) => {
          const isActive = currentView === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex flex-col items-center justify-center p-2 min-w-16 touch-target transition-all duration-200 rounded-lg ${
                isActive 
                  ? 'text-primary bg-primary/10' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
              }`}
            >
              <Icon 
                size={22} 
                className={`mb-1 ${isActive ? 'text-primary' : ''}`} 
              />
              <span className={`text-xs font-medium ${isActive ? 'text-primary' : ''}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}