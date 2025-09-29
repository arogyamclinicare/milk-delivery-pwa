import { useMemo, useState } from 'react';
import { Store, Package, ArrowRight, CheckCircle, Filter } from 'lucide-react';
import { Shop, Delivery } from '../App';
import { formatCurrency } from '../utils/formatters';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface DeliveryListViewProps {
  shops: Shop[];
  deliveries: Delivery[];
  selectedDate: string;
  onNavigateToShop: (shop: Shop, defaultTab?: 'delivery' | 'payment' | 'notes' | 'history') => void;
}

export function DeliveryListView({ 
  shops, 
  deliveries, 
  selectedDate, 
  onNavigateToShop 
}: DeliveryListViewProps) {
  const [selectedRoute, setSelectedRoute] = useState<string>('all');
  
  // Get unique routes from shops
  const availableRoutes = useMemo(() => {
    const routes = shops
      .map(shop => shop.route_number)
      .filter(route => route && route.trim() !== '')
      .filter((route, index, self) => self.indexOf(route) === index)
      .sort();
    return routes;
  }, [shops]);

  // Filter shops by selected route
  const filteredShops = useMemo(() => {
    if (selectedRoute === 'all') return shops;
    return shops.filter(shop => shop.route_number === selectedRoute);
  }, [shops, selectedRoute]);

  // Calculate delivery stats by shop for today
  const deliveryStats = useMemo(() => {
    if (!deliveries) return [];
    
    const todayDeliveries = deliveries.filter(d => d.delivery_date === selectedDate);
    const statsByShop = new Map();

    filteredShops.forEach(shop => {
      statsByShop.set(shop.id, {
        shop,
        deliveredToday: 0,
        hasDeliveryToday: false
      });
    });

    todayDeliveries.forEach(delivery => {
      const current = statsByShop.get(delivery.shop_id);
      if (current) {
        statsByShop.set(delivery.shop_id, {
          ...current,
          deliveredToday: current.deliveredToday + delivery.total_amount,
          hasDeliveryToday: true
        });
      }
    });

    return Array.from(statsByShop.values()).sort((a, b) => a.shop.name.localeCompare(b.shop.name));
  }, [filteredShops, deliveries, selectedDate]);

  const handleShopClick = (shop: Shop) => {
    onNavigateToShop(shop);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gradient-to-b from-primary/2 to-secondary/30">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
            <Package size={16} className="text-primary" />
          </div>
          <h2 className="text-lg font-semibold">Delivery Route</h2>
          <span className="bg-primary/10 text-primary px-2 py-1 rounded-full text-xs font-medium">
            {filteredShops.length} shops
          </span>
        </div>

        {/* Route Filter */}
        {availableRoutes.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Filter size={16} className="text-muted-foreground" />
              <span className="text-sm font-medium">Filter by Route:</span>
            </div>
            <Select value={selectedRoute} onValueChange={setSelectedRoute}>
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue placeholder="Select route" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Routes ({shops.length} shops)</SelectItem>
                {availableRoutes.map(route => (
                  <SelectItem key={route} value={route}>
                    {route} ({shops.filter(s => s.route_number === route).length} shops)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Shop List */}
        <div className="space-y-2">
          {deliveryStats.map(({ shop, deliveredToday, hasDeliveryToday }) => (
            <div
              key={shop.id}
              data-testid="shop-item"
              onClick={() => handleShopClick(shop)}
              className="bg-card border border-border rounded-lg p-4 flex items-center justify-between hover:bg-accent/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    hasDeliveryToday 
                      ? 'bg-success/10' 
                      : 'bg-muted'
                  }`}>
                    <Store size={18} className={hasDeliveryToday ? 'text-success' : 'text-muted-foreground'} />
                  </div>
                  {hasDeliveryToday && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-success rounded-full flex items-center justify-center">
                      <CheckCircle size={10} className="text-white" />
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-medium">{shop.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {shop.route_number ? `Route: ${shop.route_number}` : 'No route assigned'}
                    {shop.pending > 0 && (
                      <span className="ml-2 text-warning">• Pending: {formatCurrency(shop.pending)}</span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-right">
                  {hasDeliveryToday ? (
                    <>
                      <span className="font-semibold text-success">
                        {formatCurrency(deliveredToday)}
                      </span>
                      <p className="text-xs text-muted-foreground">delivered today</p>
                    </>
                  ) : (
                    <span className="text-sm text-muted-foreground">No delivery</span>
                  )}
                </div>
                <ArrowRight size={16} className="text-muted-foreground" />
              </div>
            </div>
          ))}
        </div>

        {/* Quick Stats */}
        <div className="mt-6 bg-muted/30 rounded-lg p-4">
          <h3 className="font-medium mb-2">Route Summary</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Delivered Today</p>
              <p className="font-semibold text-success">
                {formatCurrency(deliveryStats.reduce((sum, s) => sum + s.deliveredToday, 0))}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Shops Visited</p>
              <p className="font-semibold text-primary">
                {deliveryStats.filter(s => s.hasDeliveryToday).length} / {shops.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom padding for navigation */}
      <div className="h-20"></div>
    </div>
  );
}