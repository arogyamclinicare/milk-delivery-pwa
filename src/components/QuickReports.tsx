import { useMemo, useState } from 'react';
import { Delivery } from '../App';
import { formatCurrency, formatDate } from '../utils/formatters';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
// import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  BarChart3, 
  // TrendingUp, 
  DollarSign, 
  Package, 
  // Clock,
  // MapPin,
  // Calendar,
  // Eye,
  Activity
} from 'lucide-react';

interface QuickReportsProps {
  deliveries: Delivery[];
  selectedDate: string;
  onClose: () => void;
}

interface DailyReport {
  date: string;
  delivered: number;
  collected: number;
  pending: number;
  shopsVisited: number;
  deliveryCount: number;
  paymentCount: number;
}

interface ProductReport {
  milkTypeId: string;
  productName: string;
  quantity: number;
  revenue: number;
  deliveryCount: number;
}

// interface ShopReport {
//   shopId: string;
//   shopName: string;
//   delivered: number;
//   collected: number;
//   pending: number;
//   lastVisit: string;
// }

export function QuickReports({ 
  deliveries, 
  selectedDate, 
  onClose
}: QuickReportsProps) {
  const [activeTab, setActiveTab] = useState('today');

  // Generate daily reports for last 7 days
  const dailyReports = useMemo((): DailyReport[] => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayDeliveries = deliveries.filter(d => d.delivery_date === date);
      
      const delivered = dayDeliveries.reduce((sum, d) => sum + d.total_amount, 0);
      const collected = dayDeliveries
        .filter(d => d.payment_status === 'paid')
        .reduce((sum, d) => sum + d.payment_amount, 0);
      const pending = Math.max(0, delivered - collected);
      
      const shopsVisited = new Set(dayDeliveries.map(d => d.shop_id)).size;

      return {
        date,
        delivered,
        collected,
        pending,
        shopsVisited,
        deliveryCount: dayDeliveries.length,
        paymentCount: dayDeliveries.filter(d => d.payment_status === 'paid').length
      };
    });
  }, [deliveries]);

  // Today's live report
  const todayReport = useMemo(() => {
    return dailyReports.find(r => r.date === selectedDate) || {
      date: selectedDate,
      delivered: 0,
      collected: 0,
      pending: 0,
      shopsVisited: 0,
      deliveryCount: 0,
      paymentCount: 0
    };
  }, [dailyReports, selectedDate]);

  // Product performance report
  const productReports = useMemo((): ProductReport[] => {
    // Simplified for now - return empty array since we don't have product breakdown
    return [];
  }, []);

  // Live delivery tracking for today
  const todayDeliveries = useMemo(() => {
    return deliveries
      .filter(d => d.delivery_date === selectedDate)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [deliveries, selectedDate]);

  const todayPayments = useMemo(() => {
    return deliveries
      .filter(d => d.delivery_date === selectedDate && d.payment_status === 'paid')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [deliveries, selectedDate]);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto max-h-[85vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <span>Daily Reports</span>
          </DialogTitle>
          <DialogDescription>
            View your daily delivery and payment reports, track performance, and monitor business insights.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="today" className="text-xs">Live Today</TabsTrigger>
            <TabsTrigger value="weekly" className="text-xs">7 Days</TabsTrigger>
            <TabsTrigger value="products" className="text-xs">Products</TabsTrigger>
          </TabsList>

          {/* Today's Live Report */}
          <TabsContent value="today" className="flex-1 overflow-auto space-y-4">
            {/* Summary Stats */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center space-x-2">
                  <Activity className="h-4 w-4 text-primary" />
                  <span>Live Summary</span>
                  <Badge variant="outline" className="text-xs ml-auto">
                    {formatDate(selectedDate)}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground">Delivered</p>
                    <p className="font-bold text-delivery">{formatCurrency(todayReport.delivered)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Collected</p>
                    <p className="font-bold text-payment">{formatCurrency(todayReport.collected)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Shops</p>
                    <p className="font-bold">{todayReport.shopsVisited}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Live Deliveries */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center space-x-2">
                  <Package className="h-4 w-4 text-delivery" />
                  <span>Today's Deliveries</span>
                  <Badge variant="outline" className="text-xs ml-auto">
                    {todayDeliveries.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {todayDeliveries.length > 0 ? (
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {todayDeliveries.slice(0, 5).map((delivery) => (
                      <div key={delivery.id} className="flex justify-between items-center text-sm">
                        <div>
                          <p className="font-medium">Shop #{delivery.shop_id}</p>
                          <p className="text-xs text-muted-foreground">{formatTime(delivery.created_at)}</p>
                        </div>
                        <span className="font-semibold text-delivery">
                          {formatCurrency(delivery.total_amount)}
                        </span>
                      </div>
                    ))}
                    {todayDeliveries.length > 5 && (
                      <p className="text-xs text-muted-foreground text-center">
                        +{todayDeliveries.length - 5} more deliveries
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No deliveries yet today
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Live Payments */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-payment" />
                  <span>Today's Payments</span>
                  <Badge variant="outline" className="text-xs ml-auto">
                    {todayPayments.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {todayPayments.length > 0 ? (
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {todayPayments.slice(0, 5).map((delivery) => (
                      <div key={delivery.id} className="flex justify-between items-center text-sm">
                        <div>
                          <p className="font-medium">Shop #{delivery.shop_id}</p>
                          <p className="text-xs text-muted-foreground">{formatTime(delivery.created_at)}</p>
                        </div>
                        <span className="font-semibold text-payment">
                          {formatCurrency(delivery.payment_amount)}
                        </span>
                      </div>
                    ))}
                    {todayPayments.length > 5 && (
                      <p className="text-xs text-muted-foreground text-center">
                        +{todayPayments.length - 5} more payments
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No payments received yet today
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Weekly Report */}
          <TabsContent value="weekly" className="flex-1 overflow-auto space-y-4">
            <div className="space-y-3">
              {dailyReports.map((report) => (
                <Card key={report.date} className={`${report.date === selectedDate ? 'border-primary bg-primary/5' : ''}`}>
                  <CardContent className="p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">
                        {formatDate(report.date)}
                      </span>
                      {report.date === selectedDate && (
                        <Badge variant="default" className="text-xs">Today</Badge>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div>
                        <p className="text-xs text-muted-foreground">Delivered</p>
                        <p className="text-sm font-semibold text-delivery">
                          {formatCurrency(report.delivered)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Collected</p>
                        <p className="text-sm font-semibold text-payment">
                          {formatCurrency(report.collected)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Shops</p>
                        <p className="text-sm font-semibold">{report.shopsVisited}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Trips</p>
                        <p className="text-sm font-semibold">{report.deliveryCount}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Product Performance */}
          <TabsContent value="products" className="flex-1 overflow-auto space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center space-x-2">
                  <Package className="h-4 w-4 text-delivery" />
                  <span>Product Performance</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {productReports.length > 0 ? (
                  <div className="space-y-3">
                    {productReports.map((product) => (
                      <div key={product.milkTypeId} className="p-3 rounded-lg bg-muted/30 border border-border/50">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-sm">{product.productName}</h4>
                          <Badge variant="outline" className="text-xs">
                            {product.deliveryCount} orders
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 text-center">
                          <div>
                            <p className="text-xs text-muted-foreground">Quantity Sold</p>
                            <p className="text-sm font-semibold">{product.quantity} units</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Revenue</p>
                            <p className="text-sm font-semibold text-delivery">
                              {formatCurrency(product.revenue)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No product data available
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end">
          <Button variant="ghost" onClick={onClose} className="w-full">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}