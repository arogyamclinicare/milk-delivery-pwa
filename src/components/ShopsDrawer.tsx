import { useState, useMemo } from 'react';
import { Shop } from '../App';
// import { formatCurrency } from '../utils/formatters';
// import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Search, MapPin } from 'lucide-react';

interface ShopsDrawerProps {
  shops: Shop[];
  onShopSelect: (shop: Shop, defaultTab?: 'delivery' | 'payment' | 'notes' | 'history') => void;
  onClose: () => void;
}

export function ShopsDrawer({ shops, onShopSelect }: ShopsDrawerProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredShops = useMemo(() => {
    return shops
      .filter(shop => shop.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [shops, searchQuery]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Search */}
      <div className="p-4 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search shops..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Shops List */}
      <div className="flex-1 overflow-auto overscroll-contain">
        <div className="p-3 space-y-2">
          {filteredShops.map((shop) => (
            <Card 
              key={shop.id}
              className="cursor-pointer hover:bg-muted/50 transition-colors touch-target"
              onClick={() => onShopSelect(shop)}
            >
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3 min-w-0 flex-1">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                      <MapPin className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-sm truncate">{shop.name}</h3>
                      <p className="text-xs text-muted-foreground">{shop.address || 'No address'}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <span className="text-xs text-muted-foreground">
                      {shop.phone || 'No phone'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {filteredShops.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">No shops found</p>
            </div>
          )}
        </div>
        
        {/* Safe area bottom padding */}
        <div className="safe-area-bottom" />
      </div>
    </div>
  );
}