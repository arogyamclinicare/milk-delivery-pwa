import { useMemo, useState, memo } from 'react';
import { Clock, Store, Milk, CheckCircle2 } from 'lucide-react';
import { Shop, Delivery } from '../App';
import { formatCurrency } from '../utils/formatters';

interface CollectionViewProps {
  shops: Shop[];
  deliveries: Delivery[];
  selectedDate: string;
  onNavigateToShop: (shop: Shop, defaultTab?: 'delivery' | 'payment' | 'notes' | 'history') => void;
  allDeliveries?: Delivery[]; // For pending payments calculation
}

export const CollectionView = memo(function CollectionView({ 
  shops, 
  deliveries,
  selectedDate,
  onNavigateToShop,
  allDeliveries
}: CollectionViewProps) {
  const [activeView, setActiveView] = useState<'boxes' | 'today-payment' | 'pending-payment'>('boxes');

  // Calculate shops that had deliveries today (for collection)
  const todayDeliveryShops = useMemo(() => {
    if (!deliveries) return [];
    
    const deliveryShopIds = deliveries
      .filter(d => d.delivery_date === selectedDate)
      .map(d => d.shop_id);
    
    const uniqueShopIds = [...new Set(deliveryShopIds)];
    
    return uniqueShopIds.map(shopId => {
      const shop = shops.find(s => s.id === shopId);
      const shopDeliveries = deliveries.filter(d => d.shop_id === shopId && d.delivery_date === selectedDate);
      const totalDelivered = shopDeliveries.reduce((sum, d) => sum + d.total_amount, 0);
      
      return shop ? { shop, deliveredAmount: totalDelivered } : null;
    }).filter(Boolean);
  }, [deliveries, selectedDate, shops]);

  // Calculate today's collected payments by shop (including partial payments)
  const todayPayments = useMemo(() => {
    if (!deliveries) return [];
    
    // Get all shops that had deliveries today
    const todayDeliveryShopIds = deliveries
      .filter(d => d.delivery_date === selectedDate)
      .map(d => d.shop_id);
    
    const uniqueShopIds = [...new Set(todayDeliveryShopIds)];
    
    return uniqueShopIds.map(shopId => {
      const shop = shops.find(s => s.id === shopId);
      const shopDeliveries = deliveries.filter(d => 
        d.shop_id === shopId && 
        d.delivery_date === selectedDate
      );
      
      const totalDelivered = shopDeliveries.reduce((sum, d) => sum + d.total_amount, 0);
      const totalCollected = shopDeliveries
        .filter(d => d.payment_status === 'paid' || d.payment_status === 'partial')
        .reduce((sum, d) => sum + (d.payment_amount || 0), 0);
      
      const isFullyPaid = totalCollected >= totalDelivered;
      const hasPartialPayment = shopDeliveries.some(d => d.payment_status === 'partial');
      
      return shop ? { 
        shop, 
        amount: totalCollected, 
        totalDelivered,
        isFullyPaid,
        hasPartialPayment,
        paymentStatus: isFullyPaid ? 'paid' : hasPartialPayment ? 'partial' : 'unpaid'
      } : null;
    }).filter(Boolean);
  }, [deliveries, selectedDate, shops]);

  // Calculate pending payments by shop (all pending amounts from all dates)
  const pendingByShop = useMemo(() => {
    const deliveriesToUse = allDeliveries || deliveries;
    if (!deliveriesToUse) return [];
    
    // Get all shop IDs that have pending/partial payments
    const pendingShopIds = deliveriesToUse
      .filter(d => d.payment_status === 'pending' || d.payment_status === 'partial')
      .map(d => d.shop_id);
    
    const uniqueShopIds = [...new Set(pendingShopIds)];
    
    return uniqueShopIds.map(shopId => {
      const shop = shops.find(s => s.id === shopId);
      const shopDeliveries = deliveriesToUse.filter(d => 
        d.shop_id === shopId && 
        (d.payment_status === 'pending' || d.payment_status === 'partial')
      );
      
      const totalPending = shopDeliveries.reduce((sum, d) => {
        if (d.payment_status === 'pending') {
          return sum + d.total_amount;
        } else if (d.payment_status === 'partial') {
          return sum + (d.total_amount - d.payment_amount);
        }
        return sum;
      }, 0);
      
      // Only include shops that actually have pending amounts > 0
      return shop && totalPending > 0 ? { shop, amount: totalPending } : null;
    }).filter(Boolean);
  }, [allDeliveries, deliveries, shops]);


  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h1 className="text-xl font-bold text-foreground">Collection</h1>
        <p className="text-sm text-muted-foreground">Manage payments and collections</p>
      </div>

      {/* Summary Cards */}
      <div className="p-4 bg-muted/30">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-success/10 border border-success/20 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-5 w-5 text-success" />
              <div>
                <div className="text-lg font-bold text-success">
                  {formatCurrency(todayPayments.reduce((sum, p) => sum + (p?.amount || 0), 0))}
                </div>
                <div className="text-xs text-success/80">Collected Today</div>
              </div>
            </div>
          </div>

          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-destructive" />
              <div>
                <div className="text-lg font-bold text-destructive">
                  {formatCurrency(pendingByShop.reduce((sum, p) => sum + (p?.amount || 0), 0))}
                </div>
                <div className="text-xs text-destructive/80">Total Pending</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View Toggle */}
      <div className="p-4 border-b border-border">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveView('boxes')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeView === 'boxes'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Today's Payments
          </button>
          <button
            onClick={() => setActiveView('pending-payment')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeView === 'pending-payment'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Pending Payments
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto overscroll-contain">
        {activeView === 'boxes' && (
          <div className="p-4 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Today's Payments</h2>
            {todayDeliveryShops.length > 0 ? (
              <div className="space-y-3">
                {todayDeliveryShops.map((item) => {
                  if (!item) return null;
                  const { shop, deliveredAmount } = item;
                  
                  // Check payment status for this shop
                  const shopDeliveries = deliveries.filter(d => 
                    d.shop_id === shop.id && d.delivery_date === selectedDate
                  );
                  
                  const totalCollected = shopDeliveries.reduce((sum, d) => sum + (d.payment_amount || 0), 0);
                  const isFullyPaid = totalCollected >= deliveredAmount;
                  const isPartiallyPaid = totalCollected > 0 && totalCollected < deliveredAmount;
                  
                  return (
                    <div
                      key={shop.id}
                      className="flex items-center justify-between p-4 bg-card border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => onNavigateToShop(shop, 'payment')}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          isFullyPaid ? 'bg-success/10' : 
                          isPartiallyPaid ? 'bg-warning/10' : 
                          'bg-primary/10'
                        }`}>
                          {isFullyPaid ? (
                            <CheckCircle2 className="h-5 w-5 text-success" />
                          ) : isPartiallyPaid ? (
                            <Clock className="h-5 w-5 text-warning" />
                          ) : (
                            <Store className="h-5 w-5 text-primary" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">{shop.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {isFullyPaid ? 'Fully Paid' : 
                             isPartiallyPaid ? 'Partially Paid' : 
                             'Unpaid'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-success">{formatCurrency(deliveredAmount)}</p>
                        {isPartiallyPaid && (
                          <p className="text-xs text-muted-foreground">
                            Paid: {formatCurrency(totalCollected)}
                          </p>
                        )}
                        <div className={`text-xs px-2 py-1 rounded-full mt-1 ${
                          isFullyPaid ? 'bg-success/10 text-success' : 
                          isPartiallyPaid ? 'bg-warning/10 text-warning' : 
                          'bg-primary/10 text-primary'
                        }`}>
                          {isFullyPaid ? '✓ Paid' : 
                           isPartiallyPaid ? '⚠ Partial' : 
                           '⏳ Unpaid'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Milk className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No deliveries today</p>
                <p className="text-sm">Start your route to see deliveries here</p>
              </div>
            )}
          </div>
        )}

        {activeView === 'today-payment' && (
          <div className="p-4 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Today's Collected Payments</h2>
            {todayPayments.length > 0 ? (
              <div className="space-y-3">
                {todayPayments.map((item) => {
                  if (!item) return null;
                  const { shop, amount, totalDelivered, isFullyPaid, paymentStatus } = item;
                  return (
                    <div
                      key={shop.id}
                      className="flex items-center justify-between p-4 bg-card border border-border rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          isFullyPaid ? 'bg-success/10' : 'bg-warning/10'
                        }`}>
                          {isFullyPaid ? (
                            <CheckCircle2 className="h-5 w-5 text-success" />
                          ) : (
                            <Clock className="h-5 w-5 text-warning" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">{shop.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {isFullyPaid ? 'Fully Paid' : 'Partially Paid'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-success">{formatCurrency(amount)}</p>
                        {!isFullyPaid && (
                          <p className="text-xs text-muted-foreground">
                            of {formatCurrency(totalDelivered)}
                          </p>
                        )}
                        <div className={`text-xs px-2 py-1 rounded-full mt-1 ${
                          isFullyPaid 
                            ? 'bg-success/10 text-success' 
                            : 'bg-warning/10 text-warning'
                        }`}>
                          {paymentStatus === 'paid' ? '✓ Paid' : '⚠ Partial'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No payments collected today</p>
                <p className="text-sm">Collected payments will appear here</p>
              </div>
            )}
          </div>
        )}

        {activeView === 'pending-payment' && (
          <div className="p-4 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Pending Payments</h2>
            {pendingByShop.length > 0 ? (
              <div className="space-y-3">
                {pendingByShop.map((item) => {
                  if (!item) return null;
                  const { shop, amount } = item;
                  return (
                    <div
                      key={shop.id}
                      className="flex items-center justify-between p-4 bg-card border border-border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => onNavigateToShop(shop, 'payment')}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-pending/10 rounded-lg flex items-center justify-center">
                          <Clock className="h-5 w-5 text-pending" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">{shop.name}</h3>
                          <p className="text-sm text-muted-foreground">Pending payment</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-pending">{formatCurrency(amount)}</p>
                        <p className="text-xs text-muted-foreground">Tap to collect</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No pending payments</p>
                <p className="text-sm">All payments are up to date</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});