import React, { useMemo, useState, memo } from 'react';
import { Clock, Store, Milk, CheckCircle2, AlertCircle } from 'lucide-react';
import { Shop, Delivery } from '../App';
import { formatCurrency } from '../utils/formatters';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

interface NewCollectionViewProps {
  shops: Shop[];
  deliveries: Delivery[];
  selectedDate: string;
  onNavigateToShop: (shop: Shop, defaultTab?: 'delivery' | 'payment' | 'notes' | 'history') => void;
  allDeliveries?: Delivery[];
}

export const NewCollectionView = memo(function NewCollectionView({ 
  shops, 
  deliveries,
  selectedDate,
  onNavigateToShop,
  allDeliveries
}: NewCollectionViewProps) {
  const [activeView, setActiveView] = useState<'today' | 'pending'>('today');

  // Calculate today's deliveries and payments
  const todayData = useMemo(() => {
    const todayDeliveries = deliveries.filter(d => d.delivery_date === selectedDate);
    
    return shops.map(shop => {
      const shopDeliveries = todayDeliveries.filter(d => d.shop_id === shop.id);
      
      if (shopDeliveries.length === 0) return null;

      const totalDelivered = shopDeliveries.reduce((sum, d) => sum + d.total_amount, 0);
      const totalPaid = shopDeliveries.reduce((sum, d) => sum + (d.payment_amount || 0), 0);
      const remaining = totalDelivered - totalPaid;
      
      const status = totalPaid >= totalDelivered ? 'paid' : 
                    totalPaid > 0 ? 'partial' : 'pending';

      return {
        shop,
        totalDelivered,
        totalPaid,
        remaining,
        status,
        deliveries: shopDeliveries
      };
    }).filter(Boolean);
  }, [shops, deliveries, selectedDate]);

  // Calculate pending payments (all unpaid amounts from all dates)
  const pendingData = useMemo(() => {
    const allDeliveriesToUse = allDeliveries || deliveries;
    
    return shops.map(shop => {
      const shopDeliveries = allDeliveriesToUse.filter(d => d.shop_id === shop.id);
      
      // Calculate pending amounts
      const pendingDeliveries = shopDeliveries.filter(d => {
        if (d.payment_status === 'pending') return true;
        if (d.payment_status === 'partial') return (d.total_amount - d.payment_amount) > 0;
        return false;
      });

      if (pendingDeliveries.length === 0) return null;

      const totalPending = pendingDeliveries.reduce((sum, d) => {
        if (d.payment_status === 'pending') {
          return sum + d.total_amount;
        } else if (d.payment_status === 'partial') {
          return sum + (d.total_amount - d.payment_amount);
        }
        return sum;
      }, 0);

      return {
        shop,
        totalPending,
        pendingDeliveries,
        oldestPendingDate: Math.min(...pendingDeliveries.map(d => new Date(d.delivery_date).getTime()))
      };
    }).filter(Boolean);
  }, [shops, allDeliveries, deliveries]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b bg-background">
        <h1 className="text-xl font-semibold text-foreground">Collection Management</h1>
        <p className="text-sm text-muted-foreground">
          Manage payments and track pending amounts
        </p>
      </div>

      {/* Navigation */}
      <div className="p-4 border-b bg-muted/30">
        <div className="flex space-x-2">
          <Button
            variant={activeView === 'today' ? 'default' : 'outline'}
            onClick={() => setActiveView('today')}
            className="flex-1"
          >
            Today's Payments ({todayData.length})
          </Button>
          <Button
            variant={activeView === 'pending' ? 'default' : 'outline'}
            onClick={() => setActiveView('pending')}
            className="flex-1"
          >
            Pending Payments ({pendingData.length})
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {activeView === 'today' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Today's Payments</h2>
            {todayData.length > 0 ? (
              <div className="space-y-3">
                {todayData.map((item) => (
                  <Card key={item.shop.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            item.status === 'paid' ? 'bg-success/10' :
                            item.status === 'partial' ? 'bg-warning/10' : 'bg-destructive/10'
                          }`}>
                            {item.status === 'paid' ? (
                              <CheckCircle2 className="h-5 w-5 text-success" />
                            ) : item.status === 'partial' ? (
                              <Clock className="h-5 w-5 text-warning" />
                            ) : (
                              <AlertCircle className="h-5 w-5 text-destructive" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-semibold">{item.shop.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {item.status === 'paid' ? 'Fully Paid' :
                               item.status === 'partial' ? 'Partially Paid' : 'Unpaid'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-primary">
                            {formatCurrency(item.totalDelivered)}
                          </div>
                          {item.status === 'partial' && (
                            <div className="text-sm text-muted-foreground">
                              Paid: {formatCurrency(item.totalPaid)}
                            </div>
                          )}
                          {item.remaining > 0 && (
                            <div className="text-sm text-destructive">
                              Due: {formatCurrency(item.remaining)}
                            </div>
                          )}
                          <Badge 
                            variant={item.status === 'paid' ? 'default' : 
                                   item.status === 'partial' ? 'secondary' : 'destructive'}
                            className="mt-1"
                          >
                            {item.status === 'paid' ? '✓ Paid' :
                             item.status === 'partial' ? '⚠ Partial' : '⏳ Unpaid'}
                          </Badge>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t">
                        <Button
                          onClick={() => onNavigateToShop(item.shop, 'payment')}
                          variant="outline"
                          size="sm"
                          className="w-full"
                        >
                          Manage Payment
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Milk className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No deliveries today</p>
              </div>
            )}
          </div>
        )}

        {activeView === 'pending' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Pending Payments</h2>
            {pendingData.length > 0 ? (
              <div className="space-y-3">
                {pendingData.map((item) => (
                  <Card key={item.shop.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                            <AlertCircle className="h-5 w-5 text-destructive" />
                          </div>
                          <div>
                            <h3 className="font-semibold">{item.shop.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {item.pendingDeliveries.length} pending delivery{item.pendingDeliveries.length > 1 ? 'ies' : ''}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Oldest: {new Date(item.oldestPendingDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-destructive">
                            {formatCurrency(item.totalPending)}
                          </div>
                          <Badge variant="destructive" className="mt-1">
                            ⏳ Pending
                          </Badge>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t">
                        <Button
                          onClick={() => onNavigateToShop(item.shop, 'payment')}
                          variant="outline"
                          size="sm"
                          className="w-full"
                        >
                          Collect Payment
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No pending payments</p>
                <p className="text-sm">All shops are up to date!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
